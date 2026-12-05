import { KNOWLEDGE, PERSONALITY } from './knowledge.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { message, currentPage, history = [] } = req.body || {};
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: 'Missing GEMINI_API_KEY in Vercel Environment Variables' });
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

  const models = ['gemini-3.8-flash', 'gemini-2.5-flash', 'gemini-2.5-flash-lite'];
  const errors = [];

  for (const model of models) {
    try {
      const generationConfig = {
        maxOutputTokens: 200,
        temperature: 0.7
      };

      if (model.startsWith('gemini-2.5')) {
        generationConfig.thinkingConfig = { thinkingBudget: 0 };
      }

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig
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
        const msg = `${model} (${response.status}): ${data?.error?.message || 'Request failed'}`;
        errors.push(msg);
        console.error(msg);
        continue;
      }

      const parts = data?.candidates?.[0]?.content?.parts || [];
      const answerPart = parts.find((p) => typeof p.text === 'string' && !p.thought) || parts[parts.length - 1];
      const rawReply = answerPart?.text?.trim();

      if (!rawReply) continue;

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

      return res.status(200).json({ text: cleanReply, nav: navTarget });
    } catch (err) {
      errors.push(`${model}: ${err.message}`);
      console.error(`${model}: ${err.message}`);
    }
  }

  return res.status(500).json({ error: 'All models failed', details: errors });
}
