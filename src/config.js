require('dotenv').config();

const config = {
  // Slack (required)
  slackBotToken: process.env.SLACK_BOT_TOKEN,
  slackAppToken: process.env.SLACK_APP_TOKEN,
  slackSigningSecret: process.env.SLACK_SIGNING_SECRET,

  // Thread behavior
  threadThreshold: parseInt(process.env.THREAD_THRESHOLD, 10) || 5,
  repeatInterval:
    parseInt(process.env.REPEAT_INTERVAL, 10) ||
    parseInt(process.env.THREAD_THRESHOLD, 10) ||
    5,

  // LLM keys (BYOK — only one needed)
  anthropicApiKey: process.env.ANTHROPIC_API_KEY || null,
  openaiApiKey: process.env.OPENAI_API_KEY || null,
  googleApiKey: process.env.GOOGLE_API_KEY || null,

  // Derived: which LLM provider is active
  llmProvider: null,
};

// Auto-detect LLM provider (first key found wins)
if (config.anthropicApiKey) {
  config.llmProvider = 'anthropic';
} else if (config.openaiApiKey) {
  config.llmProvider = 'openai';
} else if (config.googleApiKey) {
  config.llmProvider = 'google';
}

module.exports = config;
