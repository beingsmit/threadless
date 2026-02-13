/**
 * Build the Block Kit suggestion message.
 * @param {object} opts
 * @param {number} opts.replyCount - Current thread reply count
 * @param {string|null} opts.analysis - LLM analysis text, or null for generic message
 * @param {string} opts.teamId - Slack team ID (for huddle deep link)
 * @param {string} opts.channelId - Channel ID (for huddle deep link)
 * @param {string} opts.channelName - Channel name (for calendar event details)
 * @returns {object} Block Kit message payload (blocks + text fallback)
 */
function buildSuggestionMessage({ replyCount, analysis, teamId, channelId, channelName }) {
  const messageText = analysis
    || `Hey, there's been a lot of back and forth on this thread — might be worth hopping on a quick call to sort it out :phone:`;

  // Google Calendar quick-add URL
  const calendarTitle = encodeURIComponent('Quick Sync - Thread Discussion');
  const calendarDetails = encodeURIComponent(
    `Quick sync to discuss the thread in #${channelName || 'channel'}`
  );
  const calendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${calendarTitle}&details=${calendarDetails}`;

  // Slack Huddle deep link
  const huddleUrl = `https://app.slack.com/huddle/${teamId}/${channelId}`;

  // Zoom generic start link
  const zoomUrl = 'https://zoom.us/start/videomeeting';

  const blocks = [
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: messageText,
      },
    },
    {
      type: 'actions',
      elements: [
        {
          type: 'button',
          text: { type: 'plain_text', text: ':headphones: Start Huddle', emoji: true },
          url: huddleUrl,
          action_id: 'start_huddle',
        },
        {
          type: 'button',
          text: { type: 'plain_text', text: ':movie_camera: Start Zoom', emoji: true },
          url: zoomUrl,
          action_id: 'start_zoom',
        },
        {
          type: 'button',
          text: { type: 'plain_text', text: ':calendar: Schedule Meeting', emoji: true },
          url: calendarUrl,
          action_id: 'schedule_meeting',
        },
      ],
    },
  ];

  return {
    blocks,
    text: messageText,
  };
}

module.exports = { buildSuggestionMessage };
