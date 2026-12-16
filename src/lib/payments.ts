import crypto from "node:crypto";

export interface PaymentGatewayStatus {
  configured: boolean;
  provider: string | null;
  keyId: string | null;
  message: string;
}

export function getPaymentGatewayStatus(): PaymentGatewayStatus {
  const provider = process.env.PAYMENT_GATEWAY_PROVIDER?.trim().toLowerCase() || "";
  const keyId = process.env.PAYMENT_KEY_ID?.trim() || "";
  const keySecret = process.env.PAYMENT_KEY_SECRET?.trim() || "";

  if (!provider || !keyId || !keySecret) {
    return {
      configured: false,
      provider: null,
      keyId: null,
      message:
        "Payment gateway credentials are not configured on this server. Karur Cinemas (karurcinemas.com) is the official authorized online ticket-booking source; this instance will not simulate or fake a confirmed payment without real gateway verification.",
    };
  }

  return {
    configured: true,
    provider,
    keyId,
    message: `Connected to ${provider.toUpperCase()} payment verification adapter.`,
  };
}

export function verifyRazorpaySignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const secret = process.env.PAYMENT_KEY_SECRET?.trim();
  if (!secret) return false;
  const payload = `${params.orderId}|${params.paymentId}`;
  const expected = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(params.signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function verifyGenericWebhookSignature(rawBody: string, signatureHeader: string): boolean {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET?.trim() || process.env.PAYMENT_KEY_SECRET?.trim();
  if (!secret || !signatureHeader) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signatureHeader);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
