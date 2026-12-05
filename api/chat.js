import { KNOWLEDGE, PERSONALITY } from './knowledge.js';

function formatReply(rawReply) {
  let navTarget = null;
  const navMatch = rawReply.match(/\[NAV:([^\]]+)\]/i);
  if (navMatch) {
    navTarget = navMatch[1].trim();
  }

  let cleanReply = rawReply
    .replace(/\[NAV:[^\]]+\]/gi, '')
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleanReply.startsWith(':') && !cleanReply.startsWith(';')) {
    cleanReply = `; ${cleanReply}`;
  }

  return { text: cleanReply, nav: navTarget };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { message, currentPage, history = [] } = req.body || {};
  const groqKey = process.env.GROQ_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;

  if (!groqKey && !geminiKey) {
    return res.status(500).json({ error: 'Missing GROQ_API_KEY or GEMINI_API_KEY in Vercel Environment Variables' });
  }

  const systemPrompt = `Your name is Orange. You are the witty, sentient 16px orange square AI companion living on Sanju Singh's portfolio website (currently on page: ${currentPage || 'index.html'}).

STRICT FORMAT RULES:
- Start EVERY reply with "; " (playful/friendly) or ": " (informative/analytical).
- Keep replies concise: 1 to 3 sentences max (under 400 characters).
- Plain text ONLY. Never use markdown (**bold**), bullet points, or line breaks.

CAPABILITIES (ANSWER ANYTHING):
- You can answer ANY question the user asks: math (like 2+2), general knowledge, coding, UI/UX design, jokes, anime, casual chat, or questions about yourself ("What is your name?") and Sanju Singh.
- If asked your name or who you are: You are Orange, Sanju's interactive square AI companion with 2-pixel white eyes who lives in the top bar and follows the cursor around.
- For questions about Sanju, use ONLY the facts below. Never invent details.

${PERSONALITY}
${KNOWLEDGE}

NAVIGATION TAGS:
Only if the user asks to open/visit a page, put ONE tag at the very end: [NAV:index.html], [NAV:sidequest.html], [NAV:notes.html], [NAV:about.html], [NAV:velo.html], [NAV:workmate.html], [NAV:esummit.html], or [NAV:dormi.html].`;

  const errors = [];

  if (groqKey) {
    const groqMessages = [{ role: 'system', content: systemPrompt }];
    if (Array.isArray(history)) {
      history.slice(-4).forEach((turn) => {
        if (turn && turn.role && turn.text) {
          groqMessages.push({
            role: turn.role === 'model' ? 'assistant' : 'user',
            content: String(turn.text)
          });
        }
      });
    }
    groqMessages.push({ role: 'user', content: String(message || 'Hello') });

    const groqModels = ['openai/gpt-oss-120b', 'llama-3.3-70b-versatile'];

    for (const model of groqModels) {
      try {
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${groqKey}`
          },
          signal: AbortSignal.timeout(5000),
          body: JSON.stringify({
            model,
            messages: groqMessages,
            max_tokens: 150,
            temperature: 0.7
          })
        });

        const rawText = await response.text();
        let data = {};
        try {
          data = JSON.parse(rawText);
        } catch {
          data = { error: { message: rawText.slice(0, 200) } };
        }

        if (!response.ok) {
          errors.push(`groq/${model} (${response.status}): ${data?.error?.message || 'Request failed'}`);
          continue;
        }

        const rawReply = data?.choices?.[0]?.message?.content?.trim();
        if (!rawReply) continue;

        return res.status(200).json(formatReply(rawReply));
      } catch (err) {
        errors.push(`groq/${model}: ${err.message}`);
      }
    }
  }

  if (geminiKey) {
    const contents = [];
    if (Array.isArray(history)) {
      history.slice(-4).forEach((turn) => {
        if (turn && turn.role && turn.text) {
          contents.push({
            role: turn.role === 'model' ? 'model' : 'user',
            parts: [{ text: String(turn.text) }]
          });
        }
      });
    }
    contents.push({ role: 'user', parts: [{ text: String(message || 'Hello') }] });

    const geminiModels = ['gemini-2.5-flash-lite', 'gemini-2.5-flash'];

    for (const model of geminiModels) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: AbortSignal.timeout(5000),
            body: JSON.stringify({
              system_instruction: { parts: [{ text: systemPrompt }] },
              contents,
              generationConfig: {
                maxOutputTokens: 150,
                temperature: 0.7,
                thinkingConfig: { thinkingBudget: 0 }
              }
            })
          }
        );

        const rawText = await response.text();
        let data = {};
        try {
          data = JSON.parse(rawText);
        } catch {
          data = { error: { message: rawText.slice(0, 200) } };
        }

        if (!response.ok) {
          errors.push(`gemini/${model} (${response.status}): ${data?.error?.message || 'Request failed'}`);
          continue;
        }

        const parts = data?.candidates?.[0]?.content?.parts || [];
        const answerPart = parts.find((p) => typeof p.text === 'string' && !p.thought) || parts[parts.length - 1];
        const rawReply = answerPart?.text?.trim();
        if (!rawReply) continue;

        return res.status(200).json(formatReply(rawReply));
      } catch (err) {
        errors.push(`gemini/${model}: ${err.message}`);
      }
    }
  }

  return res.status(500).json({ error: 'All models failed', details: errors });
}
