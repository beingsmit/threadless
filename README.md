<p align="center">
  <img src="threadless-logo.svg" alt="Threadless" width="420">
</p>

<p align="center"><strong>Turn endless Slack threads into quick calls.</strong></p>

Threadless monitors your Slack threads and nudges your team to hop on a video call when conversations get too long — with AI-powered context for why a call would help.

[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18-green.svg)](https://nodejs.org)

---

## Features

- **Thread Monitoring** — Automatically detects when threads exceed a configurable reply threshold
- **AI Sentiment Analysis** — Uses your own LLM key (Anthropic, OpenAI, or Google Gemini) to analyze the thread and explain *why* a call would help
- **One-Click CTAs** — Buttons to start a Slack Huddle, launch a Zoom call, or schedule a Google Calendar meeting
- **Slash Commands** — Adjust thresholds and mute/unmute channels at runtime
- **Self-Hosted & BYOK** — Bring your own API key, deploy anywhere, zero vendor lock-in

## Quick Deploy

[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/template?template=https://github.com/YOUR_USERNAME/threadless)
[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/YOUR_USERNAME/threadless)
[![Deploy to Heroku](https://www.herokucdn.com/deploy/button.svg)](https://heroku.com/deploy?template=https://github.com/YOUR_USERNAME/threadless)

## Setup

### 1. Create a Slack App

1. Go to [api.slack.com/apps](https://api.slack.com/apps) and create a new app **from scratch**
2. **Enable Socket Mode**: Settings > Socket Mode > Toggle on. Generate an App-Level Token with `connections:write` scope — this is your `SLACK_APP_TOKEN` (`xapp-...`)
3. **Add Bot Token Scopes**: OAuth & Permissions > Scopes > Add:
   - `chat:write`
   - `channels:history`
   - `groups:history`
   - `channels:read`
   - `groups:read`
   - `commands`
4. **Subscribe to Bot Events**: Event Subscriptions > Subscribe to bot events > Add:
   - `message.channels`
   - `message.groups` (for private channels)
5. **Register Slash Commands**: Slash Commands > Create New Command:
   - `/thread-threshold` — Description: "Set reply count threshold"
   - `/thread-mute` — Description: "Mute thread monitor in this channel"
   - `/thread-unmute` — Description: "Unmute thread monitor in this channel"
6. **Install to Workspace**: Install App > Install to Workspace. Copy the **Bot Token** (`xoxb-...`) and **Signing Secret** (from Basic Information).

### 2. Configure Environment

```bash
cp .env.example .env
```

Fill in your `.env`:

```env
SLACK_BOT_TOKEN=xoxb-your-bot-token
SLACK_APP_TOKEN=xapp-your-app-token
SLACK_SIGNING_SECRET=your-signing-secret

# Optional: add ONE LLM key for AI-powered analysis
ANTHROPIC_API_KEY=sk-ant-...
```

### 3. Run

```bash
npm install
npm start
```

Then invite the bot to a channel: `/invite @Threadless`

## Configuration

| Variable | Required | Default | Description |
|---|---|---|---|
| `SLACK_BOT_TOKEN` | Yes | — | Bot token (`xoxb-`) |
| `SLACK_APP_TOKEN` | Yes | — | App-level token (`xapp-`) for Socket Mode |
| `SLACK_SIGNING_SECRET` | Yes | — | Signing secret |
| `THREAD_THRESHOLD` | No | `5` | Replies before first suggestion |
| `REPEAT_INTERVAL` | No | Same as threshold | Re-suggest every N messages after first alert |
| `ANTHROPIC_API_KEY` | No | — | Anthropic Claude API key |
| `OPENAI_API_KEY` | No | — | OpenAI API key |
| `GOOGLE_API_KEY` | No | — | Google Gemini API key |

Only **one** LLM key is needed. If none is provided, the bot works with generic messages (no AI analysis).

## Slash Commands

| Command | Description |
|---|---|
| `/thread-threshold 10` | Set the reply threshold to 10 |
| `/thread-mute` | Mute the bot in the current channel |
| `/thread-unmute` | Re-enable the bot in the current channel |

## AI Sentiment Analysis

Threadless supports **Bring Your Own Key (BYOK)** — add one API key and the bot auto-detects the provider:

| Provider | Env Variable | Model Used |
|---|---|---|
| Anthropic | `ANTHROPIC_API_KEY` | claude-sonnet-4-20250514 |
| OpenAI | `OPENAI_API_KEY` | gpt-4o-mini |
| Google | `GOOGLE_API_KEY` | gemini-2.0-flash |

The bot analyzes thread messages and provides a contextual reason to hop on a call (e.g., "The team appears to be going in circles on the API design — a quick call could align everyone").

## Deployment

### Docker

```bash
docker build -t threadless .
docker run --env-file .env threadless
```

### Google Cloud Run

```bash
# Build and push
gcloud builds submit --tag gcr.io/PROJECT_ID/threadless

# Deploy (min-instances=1 required for Socket Mode's persistent connection)
gcloud run deploy threadless \
  --image gcr.io/PROJECT_ID/threadless \
  --no-allow-unauthenticated \
  --min-instances=1 \
  --set-env-vars="SLACK_BOT_TOKEN=xoxb-...,SLACK_APP_TOKEN=xapp-...,SLACK_SIGNING_SECRET=..."
```

### Railway / Render / Heroku

Use the one-click deploy buttons above, or push to GitHub and connect your repo. Config files (`railway.toml`, `render.yaml`, `Procfile`, `app.json`) are included.

## Architecture

```
app.js              — Entry point, wires all modules
src/
  config.js         — Centralized env config + LLM auto-detection
  llm.js            — LLM provider abstraction (Anthropic/OpenAI/Gemini)
  analyzer.js       — Fetches thread messages, calls LLM for analysis
  commands.js       — Slash command handlers
  message.js        — Block Kit message builder with CTA buttons
```

## License

[MIT](LICENSE) — use it, fork it, ship it.
