const { analyzeThread } = require('./llm');

/**
 * Fetch thread messages and run LLM sentiment analysis.
 * @param {import('@slack/web-api').WebClient} client - Slack Web API client
 * @param {string} channel - Channel ID
 * @param {string} threadTs - Thread timestamp
 * @returns {Promise<string|null>} Analysis text or null
 */
async function analyzeSlackThread(client, channel, threadTs) {
  try {
    const result = await client.conversations.replies({
      channel,
      ts: threadTs,
      limit: 50,
    });

    if (!result.ok || !result.messages || result.messages.length === 0) {
      return null;
    }

    // Format messages for the LLM: "userId: message text"
    // Filter out bot messages and system messages
    const formatted = result.messages
      .filter((msg) => !msg.bot_id && !msg.subtype)
      .map((msg) => `${msg.user || 'unknown'}: ${msg.text || ''}`)
      .join('\n');

    if (!formatted.trim()) return null;

    return await analyzeThread(formatted);
  } catch (error) {
    console.error('Failed to analyze thread:', error.message);
    return null;
  }
}

module.exports = { analyzeSlackThread };
