import { NextResponse, type NextRequest } from 'next/server';
import { fetchWithRetry, safeParseJson } from '@/lib/http';
import { isSafeDataId, verifyMercadoPagoSignature } from '@/lib/mercadopago';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN?.trim();
  const webhookSecret = process.env.MERCADOPAGO_WEBHOOK_SECRET?.trim();

  // Fail closed when webhook secret is not configured (prevents unauthenticated lookup oracle)
  if (!webhookSecret) {
    return NextResponse.json({ ok: false, error: 'webhook_not_configured' }, { status: 503 });
  }

  const url = req.nextUrl;
  const queryId = url.searchParams.get('data.id') || url.searchParams.get('id');
  const queryTopic = url.searchParams.get('type') || url.searchParams.get('topic');

  let body: { type?: unknown; data?: { id?: unknown } } = {};
  try {
    const parsed: unknown = await req.json();
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      body = parsed as typeof body;
    }
  } catch {
    // Some Mercado Pago probes send query params only
  }

  const topic = typeof body.type === 'string' ? body.type : queryTopic || '';
  const bodyId = body.data && typeof body.data === 'object' && body.data.id != null ? String(body.data.id) : null;

  // Mercado Pago signs query param data.id; reject if query and body disagree
  if (queryId && bodyId && queryId !== bodyId) {
    return NextResponse.json({ ok: false, error: 'id_mismatch' }, { status: 400 });
  }
  const dataId = queryId || bodyId;

  if (!isSafeDataId(dataId)) {
    return NextResponse.json({ ok: false, error: 'invalid_data_id' }, { status: 400 });
  }

  const okSig = verifyMercadoPagoSignature({
    secret: webhookSecret,
    xSignature: req.headers.get('x-signature'),
    xRequestId: req.headers.get('x-request-id'),
    dataId,
  });
  if (!okSig) {
    return NextResponse.json({ ok: false, error: 'invalid_signature' }, { status: 401 });
  }

  if (topic !== 'payment') {
    return NextResponse.json({ ok: true });
  }

  if (!accessToken) {
    return NextResponse.json({ ok: false, error: 'missing_access_token' }, { status: 503 });
  }

  try {
    const mpRes = await fetchWithRetry(`https://api.mercadopago.com/v1/payments/${dataId}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: 'no-store',
      timeoutMs: 7000,
      retries: 1,
    });

    if (!mpRes.ok) {
      return NextResponse.json({ ok: false, error: 'payment_lookup_failed' }, { status: 502 });
    }

    const payment = await safeParseJson<{
      id?: number;
      status?: string;
      status_detail?: string;
      external_reference?: string;
      transaction_amount?: number;
      currency_id?: string;
    }>(mpRes);
    if (!payment) {
      return NextResponse.json({ ok: false, error: 'invalid_payment_payload' }, { status: 502 });
    }

    console.info(
      JSON.stringify({
        event: 'mercadopago.payment.verified',
        paymentId: payment.id,
        status: payment.status,
        statusDetail: payment.status_detail,
        externalReference: payment.external_reference,
        amount: payment.transaction_amount,
        currency: payment.currency_id,
      }),
    );

    // Never echo payment metadata back in HTTP response
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: 'payment_lookup_error' }, { status: 502 });
  }
}
