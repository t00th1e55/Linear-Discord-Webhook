/**
 * Discord webhook integration
 */

import type { LinearWebhookPayload } from './linear';

interface DiscordEmbed {
  title: string;
  url: string;
  description?: string;
  color: number;
  fields: Array<{
    name: string;
    value: string;
    inline?: boolean;
  }>;
  footer?: {
    text: string;
    icon_url?: string;
  };
  timestamp: string;
}

interface DiscordWebhookPayload {
  embeds: DiscordEmbed[];
}

const COLORS = {
  create: 0x00c853,  // Green
  update: 0xffd600,  // Yellow
  remove: 0xff1744,  // Red
};

const ACTION_EMOJIS: Record<string, string> = {
  create: '🆕',
  update: '✏️',
  remove: '🗑️',
};

/**
 * Transform Linear payload to Discord embed
 */
export function createDiscordEmbed(payload: LinearWebhookPayload): DiscordWebhookPayload {
  const { action, data, actor, url, createdAt } = payload;
  const issueId = data.identifier || data.id.slice(0, 8);
  const title = data.title || 'Untitled';

  const fields: DiscordEmbed['fields'] = [
    {
      name: 'Status',
      value: data.state?.name || 'Unknown',
      inline: true,
    },
    {
      name: 'Actor',
      value: actor.name,
      inline: true,
    },
  ];

  if (data.assignee) {
    fields.push({
      name: 'Assignee',
      value: data.assignee.name,
      inline: true,
    });
  }

  const embed: DiscordEmbed = {
    title: `${ACTION_EMOJIS[action] || '📋'} ${issueId}: ${title}`,
    url,
    color: COLORS[action] || COLORS.update,
    fields,
    footer: {
      text: 'Linear',
      icon_url: 'https://linear.app/favicon.ico',
    },
    timestamp: createdAt,
  };

  return { embeds: [embed] };
}

/**
 * Send embed to Discord webhook
 * @param webhookUrl - Discord webhook URL
 * @param embed - Discord embed payload
 */
export async function sendToDiscord(
  webhookUrl: string,
  embed: DiscordWebhookPayload
): Promise<Response> {
  return fetch(webhookUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(embed),
  });
}
