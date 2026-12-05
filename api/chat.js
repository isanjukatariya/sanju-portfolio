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

      const data = await response.json();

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
