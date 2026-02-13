/**
 * Register slash command handlers on the Bolt app.
 * @param {import('@slack/bolt').App} app - The Bolt App instance
 * @param {object} state - Shared mutable state: { threshold, repeatInterval, mutedChannels }
 */
function registerCommands(app, state) {
  // /thread-threshold <number>
  app.command('/thread-threshold', async ({ command, ack, respond }) => {
    await ack();

    const newVal = parseInt(command.text.trim(), 10);
    if (isNaN(newVal) || newVal < 1) {
      await respond({
        response_type: 'ephemeral',
        text: ':warning: Please provide a valid positive number. Usage: `/thread-threshold 10`',
      });
      return;
    }

    state.threshold = newVal;
    await respond({
      response_type: 'ephemeral',
      text: `:white_check_mark: Thread threshold updated to *${newVal}* replies.`,
    });
  });

  // /thread-mute
  app.command('/thread-mute', async ({ command, ack, respond }) => {
    await ack();

    const channelId = command.channel_id;
    state.mutedChannels.add(channelId);
    await respond({
      response_type: 'ephemeral',
      text: `:mute: Thread monitor muted in <#${channelId}>. Use \`/thread-unmute\` to re-enable.`,
    });
  });

  // /thread-unmute
  app.command('/thread-unmute', async ({ command, ack, respond }) => {
    await ack();

    const channelId = command.channel_id;
    state.mutedChannels.delete(channelId);
    await respond({
      response_type: 'ephemeral',
      text: `:loud_sound: Thread monitor re-enabled in <#${channelId}>.`,
    });
  });
}

module.exports = { registerCommands };
