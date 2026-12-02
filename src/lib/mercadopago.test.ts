import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { describe, test } from 'node:test';
import {
  BUTTON_COLORS,
  COMPONENTS_CATALOG,
  CORE_KIT_FINAL_PRICE,
  EDITIONS,
  MAX_ITEM_QTY,
  SHELL_COLORS,
  SITE_URL,
  sanitizeCartItems,
} from '@/lib/catalog';
import {
  buildMercadoPagoPreferencePayload,
  isSafeDataId,
  pickCheckoutUrl,
  resolveServerOrder,
  resolveTrustedSiteOrigin,
  verifyMercadoPagoSignature,
} from '@/lib/mercadopago';

describe('Mercado Pago server-authoritative security & pricing', () => {
  test('resolves configured robot kits with exact catalog ARS prices', () => {
    const order = resolveServerOrder([
      { id: 'bipo-kit-pro-hueso-celeste', qty: 1 },
      { id: 'bipo-kit-mini-celeste-sol', qty: 2 },
    ]);

    assert.equal(order.subtotal, 99900 + 64900 * 2);
    assert.equal(order.discount, 0);
    assert.equal(order.total, 229700);
    assert.equal(order.freeShip, true);
    assert.equal(order.items.length, 2);
    assert.equal(order.items[0]?.unit_price, 99900);
    assert.equal(order.items[0]?.currency_id, 'ARS');
  });

  test('applies 10% core-kit discount ONLY to core components (prevents edition arbitrage)', () => {
    const coreItems = COMPONENTS_CATALOG.filter((c) => c.coreKit).map((c) => ({ id: c.id, qty: 1 }));
    const order = resolveServerOrder([
      ...coreItems,
      { id: 'bipo-armado-hueso-celeste', qty: 6 },
    ]);

    assert.equal(order.hasFullCore, true);
    assert.equal(order.subtotal, 83000 + 149900 * 6);
    assert.equal(order.discount, 8300); // 10% of 83,000 ONLY, never 10% of 6x bipo-armado!
    assert.equal(order.total, 74700 + 149900 * 6);

    const mpLineSum = order.items.reduce((sum, it) => sum + it.unit_price * it.quantity, 0);
    assert.equal(mpLineSum, order.total);
  });

  test('rejects unknown SKUs, invalid colors, empty carts, and out-of-range quantities', () => {
    assert.throws(() => resolveServerOrder([]));
    assert.throws(() => resolveServerOrder([{ id: 'fake-sku', qty: 1 }]));
    assert.throws(() => resolveServerOrder([{ id: 'bipo-kit-pro-neon-celeste', qty: 1 }]));
    assert.throws(() => resolveServerOrder([{ id: 'comp-esp32s3', qty: 0 }]));
    assert.throws(() => resolveServerOrder([{ id: 'comp-esp32s3', qty: 21 }]));
  });

  test('resolveTrustedSiteOrigin rejects spoofed http hosts in production and falls back to SITE_URL', () => {
    assert.equal(resolveTrustedSiteOrigin('http://evil.com', 'production'), SITE_URL);
    assert.equal(resolveTrustedSiteOrigin('http://localhost:4174', 'production'), SITE_URL);
    assert.equal(resolveTrustedSiteOrigin('https://bipo.com.ar/', 'production'), 'https://bipo.com.ar');
    assert.equal(resolveTrustedSiteOrigin('http://localhost:4174', 'development'), 'http://localhost:4174');
  });

  test('omits auto_return/notification_url on localhost and ignores non-string payer fields', () => {
    const order = resolveServerOrder([{ id: 'bipo-kit-pro-hueso-celeste', qty: 1 }]);

    const localPayload = buildMercadoPagoPreferencePayload({
      order,
      origin: 'http://localhost:4174',
      externalReference: 'bipo-test-1',
      payerName: 12345,
      payerEmail: { bad: true },
    });
    assert.equal(localPayload.auto_return, undefined);
    assert.equal(localPayload.notification_url, undefined);
    assert.equal(localPayload.payer, undefined);

    const prodPayload = buildMercadoPagoPreferencePayload({
      order,
      origin: 'https://bipo.com.ar',
      externalReference: 'bipo-prod-1',
      payerName: 'Gonzalo',
      payerEmail: 'gonza@bipo.com.ar',
    });
    assert.equal(prodPayload.auto_return, 'approved');
    assert.equal(prodPayload.notification_url, 'https://bipo.com.ar/api/mercadopago/webhook');
    assert.deepEqual(prodPayload.payer, { name: 'Gonzalo', email: 'gonza@bipo.com.ar' });
  });

  test('pickCheckoutUrl enforces strict environment isolation and https://*.mercadopago.* domain', () => {
    const valid = {
      init_point: 'https://www.mercadopago.com.ar/checkout/v1/redirect?pref_id=1',
      sandbox_init_point: 'https://sandbox.mercadopago.com.ar/checkout/v1/redirect?pref_id=1',
    };
    assert.equal(pickCheckoutUrl('TEST-12345', valid), valid.sandbox_init_point);
    assert.equal(pickCheckoutUrl('APP_USR-12345', valid), valid.init_point);

    // No cross-fallback between sandbox and prod
    assert.equal(pickCheckoutUrl('APP_USR-12345', { sandbox_init_point: valid.sandbox_init_point }), null);
    assert.equal(pickCheckoutUrl('TEST-12345', { init_point: valid.init_point }), null);

    // Reject untrusted or non-HTTPS redirect URLs
    assert.equal(pickCheckoutUrl('APP_USR-12345', { init_point: 'https://evil.com/phish' }), null);
    assert.equal(pickCheckoutUrl('APP_USR-12345', { init_point: 'http://www.mercadopago.com.ar/checkout' }), null);
  });

  test('isSafeDataId blocks path traversal and verifies webhook HMAC-SHA256 + replay window', () => {
    assert.equal(isSafeDataId('..'), false);
    assert.equal(isSafeDataId('../payments/1'), false);
    assert.equal(isSafeDataId('987654321'), true);

    const secret = 'whsec_bipo_test_secret';
    const nowSec = 1733100000;
    const dataId = '987654321';
    const requestId = 'req-abc-123';
    const manifest = `id:${dataId};request-id:${requestId};ts:${nowSec};`;
    const validSig = crypto.createHmac('sha256', secret).update(manifest).digest('hex');

    assert.equal(
      verifyMercadoPagoSignature({
        secret,
        xSignature: `ts=${nowSec},v1=${validSig}`,
        xRequestId: requestId,
        dataId,
        nowSeconds: nowSec + 30,
      }),
      true,
    );

    // Expired timestamp (> 5 min replay window) rejected
    assert.equal(
      verifyMercadoPagoSignature({
        secret,
        xSignature: `ts=${nowSec},v1=${validSig}`,
        xRequestId: requestId,
        dataId,
        nowSeconds: nowSec + 900,
      }),
      false,
    );

    // Tampered signature rejected
    assert.equal(
      verifyMercadoPagoSignature({
        secret,
        xSignature: `ts=${nowSec},v1=${'0'.repeat(64)}`,
        xRequestId: requestId,
        dataId,
        nowSeconds: nowSec,
      }),
      false,
    );
  });

  test('every catalog component and every edition+shell+button combination resolves cleanly', () => {
    for (const comp of COMPONENTS_CATALOG) {
      const order = resolveServerOrder([{ id: comp.id, qty: 1 }]);
      assert.equal(order.total, comp.price);
      assert.equal(order.items[0]?.title, comp.name);
    }

    for (const ed of EDITIONS) {
      for (const sh of SHELL_COLORS) {
        for (const btn of BUTTON_COLORS) {
          const id = `${ed.id}-${sh.id}-${btn.id}`;
          const order = resolveServerOrder([{ id, qty: 1 }]);
          assert.equal(order.total, ed.price);
          assert.equal(order.items[0]?.description, `Carcasa ${sh.name} · Botón ${btn.name}`);
        }
      }
    }
  });

  test('sanitizeCartItems drops unknown SKUs, refreshes stale prices/names, merges duplicates, and clamps qty', () => {
    const cleaned = sanitizeCartItems([
      { id: 'legacy-broken-sku', name: 'Old', price: 1, qty: 2 },
      { id: 'bipo-kit-pro-hueso-celeste', name: 'Nombre Viejo', price: 100, qty: 15 },
      { id: 'bipo-kit-pro-hueso-celeste', name: 'Nombre Viejo', price: 100, qty: 10 },
      { id: 'comp-esp32s3', name: 'Viejo', price: 1, qty: 0 },
      { id: 'comp-st7789', name: 'Viejo', price: 1, qty: 2 },
    ]);

    assert.equal(cleaned.length, 2);
    assert.equal(cleaned[0]?.id, 'bipo-kit-pro-hueso-celeste');
    assert.equal(cleaned[0]?.price, 99900);
    assert.equal(cleaned[0]?.meta, 'Carcasa Blanco nube · Botón Celeste');
    assert.equal(cleaned[0]?.qty, MAX_ITEM_QTY);
    assert.equal(cleaned[1]?.id, 'comp-st7789');
    assert.equal(cleaned[1]?.price, 13900);
    assert.equal(cleaned[1]?.qty, 2);
    assert.equal(CORE_KIT_FINAL_PRICE, 74700);
  });
});
