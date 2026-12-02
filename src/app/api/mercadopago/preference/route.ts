import crypto from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { fetchWithRetry, safeParseJson } from '@/lib/http';
import {
  buildMercadoPagoPreferencePayload,
  pickCheckoutUrl,
  resolveServerOrder,
  resolveTrustedSiteOrigin,
  type RequestedCartItem,
} from '@/lib/mercadopago';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, code: 'INVALID_JSON', message: 'No pudimos leer los datos del pedido.' },
      { status: 400 },
    );
  }

  if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
    return NextResponse.json(
      { ok: false, code: 'INVALID_BODY', message: 'Formato de pedido inválido.' },
      { status: 400 },
    );
  }

  const body = rawBody as {
    items?: RequestedCartItem[];
    payerName?: unknown;
    payerEmail?: unknown;
    payerPhone?: unknown;
  };

  let order;
  try {
    order = resolveServerOrder(body.items ?? []);
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        code: 'INVALID_CART',
        message: err instanceof Error ? err.message : 'Carrito inválido.',
      },
      { status: 400 },
    );
  }

  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN?.trim();
  if (!accessToken) {
    return NextResponse.json(
      {
        ok: false,
        code: 'MP_NOT_CONFIGURED',
        message:
          'Mercado Pago todavía no está activado en esta tienda. Mientras tanto podés confirmar tu pedido por WhatsApp.',
      },
      { status: 503 },
    );
  }

  const origin = resolveTrustedSiteOrigin(process.env.NEXT_PUBLIC_SITE_URL, process.env.NODE_ENV);
  const externalReference = `bipo-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
  const payload = buildMercadoPagoPreferencePayload({
    order,
    origin,
    externalReference,
    payerName: body.payerName,
    payerEmail: body.payerEmail,
    payerPhone: body.payerPhone,
  });

  try {
    const mpRes = await fetchWithRetry('https://api.mercadopago.com/checkout/preferences', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'X-Idempotency-Key': externalReference,
      },
      body: JSON.stringify(payload),
      timeoutMs: 9000,
      retries: 1,
    });

    const data = await safeParseJson<{
      id?: string;
      init_point?: string;
      sandbox_init_point?: string;
    }>(mpRes);

    if (!mpRes.ok || !data) {
      return NextResponse.json(
        {
          ok: false,
          code: 'MP_API_ERROR',
          message: 'Mercado Pago no pudo iniciar el pago en este momento. Probá nuevamente en unos segundos.',
        },
        { status: 502 },
      );
    }

    const checkoutUrl = pickCheckoutUrl(accessToken, data);
    if (!checkoutUrl) {
      return NextResponse.json(
        {
          ok: false,
          code: 'MP_NO_URL',
          message: 'Mercado Pago no devolvió un enlace válido de pago.',
        },
        { status: 502 },
      );
    }

    return NextResponse.json({
      ok: true,
      preferenceId: data.id,
      checkoutUrl,
      externalReference,
      total: order.total,
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        code: 'MP_NETWORK_ERROR',
        message: 'No pudimos conectarnos con Mercado Pago. Revisá tu conexión e intentá otra vez.',
      },
      { status: 502 },
    );
  }
}
