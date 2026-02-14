/**
 * Linear webhook signature verification
 * https://linear.app/developers/webhooks
 */

const WEBHOOK_TOLERANCE_MS = 5 * 60 * 1000; // 5 minutes

export interface LinearWebhookPayload {
  action: 'create' | 'update' | 'remove';
  type: string;
  data: {
    id: string;
    identifier?: string;
    title?: string;
    state?: { name: string };
    assignee?: { name: string };
    url?: string;
    [key: string]: unknown;
  };
  actor: { name: string };
  url: string;
  createdAt: string;
  webhookTimestamp: number;
  webhookId: string;
  updatedFrom?: Record<string, unknown>;
}

/**
 * Verify Linear webhook signature using HMAC-SHA256
 * @param body - Raw request body (not re-stringified!)
 * @param signature - Linear-Signature header value
 * @param secret - Webhook signing secret
 */
export async function verifySignature(
  body: string,
  signature: string,
  secret: string
): Promise<boolean> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const computed = await crypto.subtle.sign('HMAC', key, encoder.encode(body));
  const computedHex = Array.from(new Uint8Array(computed))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');

  // Constant-time comparison
  if (computedHex.length !== signature.length) {
    return false;
  }

  let result = 0;
  for (let i = 0; i < computedHex.length; i++) {
    result |= computedHex.charCodeAt(i) ^ signature.charCodeAt(i);
  }

  return result === 0;
}

/**
 * Check if webhook timestamp is within tolerance
 * @param timestamp - webhookTimestamp from payload
 */
export function isTimestampValid(timestamp: number): boolean {
  const now = Date.now();
  const diff = Math.abs(now - timestamp);
  return diff <= WEBHOOK_TOLERANCE_MS;
}

/**
 * Check if this is an Issue event we should process
 */
export function isIssueEvent(payload: LinearWebhookPayload): boolean {
  return payload.type === 'Issue';
}
