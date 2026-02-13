const config = require('./config');

const SYSTEM_PROMPT = `You are a friendly teammate in a Slack workspace. Read the following thread and write a single casual Slack message suggesting the team hop on a quick call.

Rules:
- Write like a real person, not a bot. Sound warm and natural.
- Start with something like "Hey, there's been a good amount of back and forth here" or a similar casual opener.
- Weave in ONE specific observation about what's happening in the thread (e.g., differing opinions, complex topic, going in circles, tension).
- End by suggesting a quick call to sort it out.
- Keep it to 1-2 sentences, under 40 words total.
- You may use one emoji naturally (like :phone: or :raised_hands:).
- Do NOT use labels like "AI Insight:" or bullet points. Just write the message directly.`;

async function callAnthropic(messagesText) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': config.anthropicApiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 150,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: messagesText }],
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(`Anthropic API error: ${data.error?.message || response.status}`);
  }
  return data.content[0].text;
}

async function callOpenAI(messagesText) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.openaiApiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      max_tokens: 150,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: messagesText },
      ],
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(`OpenAI API error: ${data.error?.message || response.status}`);
  }
  return data.choices[0].message.content;
}

async function callGoogle(messagesText) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${config.googleApiKey}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ parts: [{ text: messagesText }] }],
      generationConfig: { maxOutputTokens: 150 },
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(`Google API error: ${data.error?.message || response.status}`);
  }
  return data.candidates[0].content.parts[0].text;
}

const providers = {
  anthropic: callAnthropic,
  openai: callOpenAI,
  google: callGoogle,
};

/**
 * Analyze thread messages using the configured LLM provider.
 * Returns the analysis string, or null if no LLM is configured or the call fails.
 */
async function analyzeThread(messagesText) {
  if (!config.llmProvider) return null;

  try {
    const callFn = providers[config.llmProvider];
    return await callFn(messagesText);
  } catch (error) {
    console.error(`LLM analysis failed (${config.llmProvider}):`, error.message);
    return null;
  }
}

module.exports = { analyzeThread };
