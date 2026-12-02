import crypto from 'node:crypto';
import {
  BUTTON_COLORS,
  COMPONENTS_CATALOG,
  EDITIONS,
  SHELL_COLORS,
  SITE_URL,
} from '@/lib/catalog';

export interface RequestedCartItem {
  id: string;
  qty: number;
}

export interface ResolvedLineItem {
  id: string;
  title: string;
  description: string;
  quantity: number;
  unit_price: number;
  currency_id: 'ARS';
}

export interface ResolvedOrder {
  items: ResolvedLineItem[];
  subtotal: number;
  discount: number;
  total: number;
  hasFullCore: boolean;
  freeShip: boolean;
}

const EDITION_PREFIXES = EDITIONS.map((e) => e.id).sort((a, b) => b.length - a.length);
const CORE_IDS = new Set(COMPONENTS_CATALOG.filter((c) => c.coreKit).map((c) => c.id));
const SAFE_DATA_ID_RE = /^[a-zA-Z0-9_-]{1,64}$/;
const HEX64_RE = /^[0-9a-f]{64}$/i;
const MP_HOST_RE = /(^|\.)mercadopago\.com(\.[a-z]{2})?$/i;

function resolveSingleSku(rawId: string): { id: string; title: string; description: string; unitPrice: number; isCore: boolean } | null {
  const comp = COMPONENTS_CATALOG.find((c) => c.id === rawId);
  if (comp) {
    return {
      id: comp.id,
      title: comp.name,
      description: comp.specs,
      unitPrice: comp.price,
      isCore: comp.coreKit,
    };
  }

  for (const prefix of EDITION_PREFIXES) {
    if (rawId === prefix) {
      const ed = EDITIONS.find((e) => e.id === prefix)!;
      return {
        id: ed.id,
        title: ed.name,
        description: ed.short,
        unitPrice: ed.price,
        isCore: false,
      };
    }
    if (rawId.startsWith(`${prefix}-`)) {
      const rest = rawId.slice(prefix.length + 1);
      const parts = rest.split('-');
      if (parts.length !== 2) return null;
      const [shellId, btnId] = parts;
      const shell = SHELL_COLORS.find((s) => s.id === shellId);
      const btn = BUTTON_COLORS.find((b) => b.id === btnId);
      if (!shell || !btn) return null;
      const ed = EDITIONS.find((e) => e.id === prefix)!;
      return {
        id: rawId,
        title: ed.name,
        description: `Casita ${shell.name} · Botón ${btn.name}`,
        unitPrice: ed.price,
        isCore: false,
      };
    }
  }

  return null;
}

/**
 * Resolves cart items STRICTLY against server-side catalog prices.
 * The 10% core-kit discount applies ONLY to core-kit components (never unrelated editions).
 */
export function resolveServerOrder(requested: RequestedCartItem[]): ResolvedOrder {
  if (!Array.isArray(requested) || requested.length === 0) {
    throw new Error('Tu carrito está vacío.');
  }
  if (requested.length > 25) {
    throw new Error('Demasiados productos distintos en un solo pedido.');
  }

  const merged = new Map<string, number>();
  for (const row of requested) {
    if (!row || typeof row !== 'object' || typeof row.id !== 'string' || !row.id.trim()) {
      throw new Error('Producto inválido en el carrito.');
    }
    const qty = Number(row.qty);
    if (!Number.isInteger(qty) || qty < 1 || qty > 20) {
      throw new Error('Cantidad inválida en el carrito (permitido 1 a 20).');
    }
    const nextQty = (merged.get(row.id) ?? 0) + qty;
    if (nextQty > 20) {
      throw new Error('Cantidad máxima superada para un producto.');
    }
    merged.set(row.id, nextQty);
  }

  const resolvedRaw: Array<{ id: string; title: string; description: string; quantity: number; unitPrice: number; isCore: boolean }> = [];
  for (const [id, quantity] of merged.entries()) {
    const sku = resolveSingleSku(id);
    if (!sku) {
      throw new Error('Hay un producto desconocido en el carrito.');
    }
    resolvedRaw.push({ ...sku, quantity });
  }

  const subtotal = resolvedRaw.reduce((sum, it) => sum + it.unitPrice * it.quantity, 0);
  const hasFullCore = Array.from(CORE_IDS).every((id) => merged.has(id));
  const coreSubtotal = resolvedRaw
    .filter((it) => it.isCore)
    .reduce((sum, it) => sum + it.unitPrice * it.quantity, 0);
  const discount = hasFullCore ? Math.round(coreSubtotal * 0.1) : 0;
  const total = subtotal - discount;
  const freeShip = total >= 60000;

  const items: ResolvedLineItem[] = resolvedRaw.map((it) => ({
    id: it.id,
    title: it.title.slice(0, 250),
    description: it.description.slice(0, 250),
    quantity: it.quantity,
    unit_price: hasFullCore && it.isCore ? Math.round(it.unitPrice * 0.9) : it.unitPrice,
    currency_id: 'ARS',
  }));

  return { items, subtotal, discount, total, hasFullCore, freeShip };
}

export function isHttpsOrigin(origin: string): boolean {
  try {
    const u = new URL(origin);
    return u.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Resolves a trusted origin for Mercado Pago back_urls & notification_url.
 * Never trusts raw Host / Origin request headers.
 */
export function resolveTrustedSiteOrigin(envSiteUrl?: string, nodeEnv?: string): string {
  const candidate = envSiteUrl?.trim();
  if (candidate) {
    try {
      const parsed = new URL(candidate);
      const isLocalDev =
        nodeEnv !== 'production' &&
        parsed.protocol === 'http:' &&
        (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1');
      if (parsed.protocol === 'https:' || isLocalDev) {
        return parsed.origin;
      }
    } catch {
      // fall through to safe default
    }
  }
  return nodeEnv === 'production' ? SITE_URL : 'http://localhost:4174';
}

export function buildMercadoPagoPreferencePayload(params: {
  order: ResolvedOrder;
  origin: string;
  externalReference: string;
  payerName?: unknown;
  payerEmail?: unknown;
}) {
  const cleanOrigin = params.origin.replace(/\/+$/, '');
  const https = isHttpsOrigin(cleanOrigin);

  const payload: Record<string, unknown> = {
    items: params.order.items,
    external_reference: params.externalReference,
    statement_descriptor: 'BIPO ROBOT',
    back_urls: {
      success: `${cleanOrigin}/pago/exito`,
      pending: `${cleanOrigin}/pago/pendiente`,
      failure: `${cleanOrigin}/pago/error`,
    },
    metadata: {
      source: 'bipo-web',
      has_full_core_discount: params.order.hasFullCore,
      free_shipping: params.order.freeShip,
      total_ars: params.order.total,
    },
  };

  if (https) {
    payload.auto_return = 'approved';
    payload.notification_url = `${cleanOrigin}/api/mercadopago/webhook`;
  }

  const payer: Record<string, string> = {};
  if (typeof params.payerName === 'string' && params.payerName.trim()) {
    payer.name = params.payerName.trim().slice(0, 120);
  }
  if (typeof params.payerEmail === 'string' && params.payerEmail.trim()) {
    payer.email = params.payerEmail.trim().slice(0, 160);
  }
  if (Object.keys(payer).length > 0) {
    payload.payer = payer;
  }

  return payload;
}

export function isTrustedMercadoPagoUrl(rawUrl: string | undefined): rawUrl is string {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  try {
    const u = new URL(rawUrl);
    return u.protocol === 'https:' && MP_HOST_RE.test(u.hostname);
  } catch {
    return false;
  }
}

/**
 * Fail-closed checkout URL selection: never cross-falls back between sandbox and production,
 * and strictly verifies https://*.mercadopago.* hostname.
 */
export function pickCheckoutUrl(
  accessToken: string,
  mpResponse: { init_point?: string; sandbox_init_point?: string },
): string | null {
  const isTestToken = accessToken.trim().startsWith('TEST-');
  const selected = isTestToken ? mpResponse.sandbox_init_point : mpResponse.init_point;
  return isTrustedMercadoPagoUrl(selected) ? selected : null;
}

export function isSafeDataId(value: string | null | undefined): value is string {
  return typeof value === 'string' && SAFE_DATA_ID_RE.test(value);
}

/**
 * Verifies Mercado Pago webhook HMAC-SHA256 x-signature header with replay window check.
 */
export function verifyMercadoPagoSignature(params: {
  secret: string;
  xSignature: string | null;
  xRequestId: string | null;
  dataId: string | null;
  nowSeconds?: number;
  maxAgeSeconds?: number;
}): boolean {
  if (!params.secret || !params.xSignature || !isSafeDataId(params.dataId)) return false;

  let ts = '';
  let v1 = '';
  for (const part of params.xSignature.split(',')) {
    const eq = part.indexOf('=');
    if (eq <= 0) continue;
    const k = part.slice(0, eq).trim();
    const v = part.slice(eq + 1).trim();
    if (k === 'ts' && v) ts = v;
    if (k === 'v1' && v) v1 = v;
  }
  if (!/^\d{9,13}$/.test(ts) || !HEX64_RE.test(v1)) return false;

  const tsSec = ts.length > 10 ? Math.floor(Number(ts) / 1000) : Number(ts);
  const nowSec = params.nowSeconds ?? Math.floor(Date.now() / 1000);
  const maxAge = params.maxAgeSeconds ?? 300;
  if (!Number.isFinite(tsSec) || Math.abs(nowSec - tsSec) > maxAge) {
    return false;
  }

  let manifest = `id:${params.dataId.toLowerCase()};`;
  if (params.xRequestId && params.xRequestId.trim()) {
    manifest += `request-id:${params.xRequestId.trim()};`;
  }
  manifest += `ts:${ts};`;

  const expected = crypto.createHmac('sha256', params.secret).update(manifest).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(expected, 'utf8'), Buffer.from(v1.toLowerCase(), 'utf8'));
}
