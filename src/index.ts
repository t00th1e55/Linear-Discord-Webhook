/**
 * Linear to Discord Webhook Bridge
 * Cloudflare Worker entry point
 */

import {
  verifySignature,
  isTimestampValid,
  isIssueEvent,
  type LinearWebhookPayload,
} from './linear';
import { createDiscordEmbed, sendToDiscord } from './discord';

export interface Env {
  LINEAR_WEBHOOK_SECRET: string;
  DISCORD_WEBHOOK_URL: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    // Only accept POST requests
    if (request.method !== 'POST') {
      return new Response('Method not allowed', { status: 405 });
    }

    // Get raw body for signature verification
    const body = await request.text();

    // Verify signature
    const signature = request.headers.get('Linear-Signature');
    if (!signature) {
      return new Response('Missing signature', { status: 401 });
    }

    const isValid = await verifySignature(body, signature, env.LINEAR_WEBHOOK_SECRET);
    if (!isValid) {
      return new Response('Invalid signature', { status: 401 });
    }

    // Parse payload
    let payload: LinearWebhookPayload;
    try {
      payload = JSON.parse(body);
    } catch {
      return new Response('Invalid JSON', { status: 400 });
    }

    // Verify timestamp
    if (!isTimestampValid(payload.webhookTimestamp)) {
      return new Response('Timestamp expired', { status: 401 });
    }

    // Filter: Only process Issue events
    if (!isIssueEvent(payload)) {
      return new Response('Event type ignored', { status: 200 });
    }

    // Transform and send to Discord
    const embed = createDiscordEmbed(payload);
    const discordResponse = await sendToDiscord(env.DISCORD_WEBHOOK_URL, embed);

    if (!discordResponse.ok) {
      const error = await discordResponse.text();
      console.error('Discord webhook failed:', error);
      return new Response('Discord delivery failed', { status: 500 });
    }

    return new Response('OK', { status: 200 });
  },
};
