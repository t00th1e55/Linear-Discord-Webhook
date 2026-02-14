# Linear Discord Webhook

Forward Linear issue events to Discord.

## Setup

### 1. Deploy

```bash
npm install
npm run deploy
```

Copy the deployed URL.

### 2. Create Linear Webhook

- Go to Linear → Settings → API → Webhooks
- Create webhook with your deployed URL
- Select **Issues** topic
- Copy the signing secret

### 3. Set Secrets

```bash
npx wrangler secret put LINEAR_WEBHOOK_SECRET
# Paste Linear signing secret

npx wrangler secret put DISCORD_WEBHOOK_URL
# Paste Discord webhook URL
```

Done. Create or update an issue in Linear to test.

## Development

```bash
npm run dev      # Local dev server
npm run typecheck # Type check
```
