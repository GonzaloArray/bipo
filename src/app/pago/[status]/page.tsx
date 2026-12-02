import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PaymentResultClient } from '@/components/PaymentResultClient';
import { fetchWithRetry, safeParseJson } from '@/lib/http';

export const metadata: Metadata = {
  title: 'Estado de tu pago — Bipo Argentina',
  robots: { index: false, follow: false },
};

const VALID_STATUSES = new Set(['exito', 'pendiente', 'error']);
const PAYMENT_ID_RE = /^\d{1,32}$/;
const EXT_REF_RE = /^bipo-[a-zA-Z0-9_-]{1,48}$/;

async function verifyPaymentWithMercadoPago(paymentId: string): Promise<'approved' | 'pending' | 'rejected' | 'unverified'> {
  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN?.trim();
  if (!accessToken) return 'unverified';
  try {
    const res = await fetchWithRetry(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: 'no-store',
      timeoutMs: 5500,
      retries: 1,
    });
    if (!res.ok) return 'unverified';
    const data = await safeParseJson<{ status?: string }>(res);
    if (!data) return 'unverified';
    if (data.status === 'approved') return 'approved';
    if (data.status === 'in_process' || data.status === 'pending' || data.status === 'authorized') return 'pending';
    return 'rejected';
  } catch {
    return 'unverified';
  }
}

export default async function PaymentStatusPage({
  params,
  searchParams,
}: {
  params: Promise<{ status: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { status } = await params;
  if (!VALID_STATUSES.has(status)) {
    notFound();
  }

  const sp = await searchParams;
  const rawPaymentId =
    typeof sp.payment_id === 'string'
      ? sp.payment_id
      : typeof sp.collection_id === 'string'
        ? sp.collection_id
        : undefined;
  const rawExtRef = typeof sp.external_reference === 'string' ? sp.external_reference : undefined;

  const paymentId = rawPaymentId && PAYMENT_ID_RE.test(rawPaymentId) ? rawPaymentId : undefined;
  const externalReference = rawExtRef && EXT_REF_RE.test(rawExtRef) ? rawExtRef : undefined;

  let resolvedStatus = status as 'exito' | 'pendiente' | 'error';
  let verified = false;

  // Never trust an unverified /pago/exito URL blindly
  if (resolvedStatus === 'exito') {
    if (paymentId) {
      const mpState = await verifyPaymentWithMercadoPago(paymentId);
      if (mpState === 'approved') {
        verified = true;
      } else if (mpState === 'rejected') {
        resolvedStatus = 'error';
      } else {
        resolvedStatus = 'pendiente';
      }
    } else {
      resolvedStatus = 'pendiente';
    }
  }

  return (
    <PaymentResultClient
      status={resolvedStatus}
      verified={verified}
      paymentId={paymentId}
      externalReference={externalReference}
    />
  );
}
