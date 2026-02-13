const { App } = require('@slack/bolt');
const config = require('./src/config');
const { registerCommands } = require('./src/commands');
const { analyzeSlackThread } = require('./src/analyzer');
const { buildSuggestionMessage } = require('./src/message');

const app = new App({
  token: config.slackBotToken,
  appToken: config.slackAppToken,
  signingSecret: config.slackSigningSecret,
  socketMode: true,
});

// Shared mutable state (threshold can be changed at runtime via slash commands)
const state = {
  threshold: config.threadThreshold,
  repeatInterval: config.repeatInterval,
  mutedChannels: new Set(),
  teamId: null,
};

// Map<thread_ts, { count: number, lastAlertAt: number }>
const threadTracker = new Map();

// Register slash commands
registerCommands(app, state);

// No-op action handlers for URL buttons (Slack requires acknowledgment)
app.action('start_huddle', async ({ ack }) => { await ack(); });
app.action('start_zoom', async ({ ack }) => { await ack(); });
app.action('schedule_meeting', async ({ ack }) => { await ack(); });

// Main message listener
app.message(async ({ message, client, say }) => {
  // Only process threaded replies
  if (!message.thread_ts) return;

  // Ignore bot messages, edits, deletions, etc.
  if (message.subtype) return;

  // Check muted channels
  const channelId = message.channel;
  if (state.mutedChannels.has(channelId)) return;

  const threadId = message.thread_ts;

  let thread = threadTracker.get(threadId);
  if (!thread) {
    thread = { count: 1, lastAlertAt: 0 };
    threadTracker.set(threadId, thread);
  } else {
    thread.count += 1;
  }

  const shouldAlert =
    (thread.lastAlertAt === 0 && thread.count >= state.threshold) ||
    (thread.lastAlertAt > 0 && thread.count - thread.lastAlertAt >= state.repeatInterval);

  if (shouldAlert) {
    thread.lastAlertAt = thread.count;

    try {
      // Run sentiment analysis (returns null if no LLM configured or on failure)
      const analysis = await analyzeSlackThread(client, channelId, threadId);

      // Get channel name for calendar link
      let channelName = 'channel';
      try {
        const channelInfo = await client.conversations.info({ channel: channelId });
        channelName = channelInfo.channel?.name || 'channel';
      } catch (e) {
        // Non-critical, use fallback
      }

      const messagePayload = buildSuggestionMessage({
        replyCount: thread.count,
        analysis,
        teamId: state.teamId || 'T00000000',
        channelId,
        channelName,
      });

      await say({
        ...messagePayload,
        thread_ts: threadId,
      });
    } catch (error) {
      console.error(`Failed to send suggestion for thread ${threadId}:`, error.message);
    }
  }
});

(async () => {
  // Cache team ID at startup
  try {
    const authInfo = await app.client.auth.test({ token: config.slackBotToken });
    state.teamId = authInfo.team_id;
  } catch (e) {
    console.error('Could not fetch team ID:', e.message);
  }

  await app.start();
  console.log(
    `Threadless is running! Threshold: ${state.threshold} | Repeat: ${state.repeatInterval} | LLM: ${config.llmProvider || 'none (generic messages)'}`
  );
})();
