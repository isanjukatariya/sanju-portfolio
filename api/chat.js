const models = ['gemini-2.5-flash-lite', 'gemini-2.5-flash', 'gemini-3.8-flash'];
  const errors = [];

  for (const model of models) {
    try {
      const generationConfig = {
        maxOutputTokens: 150,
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
          signal: AbortSignal.timeout(5000),
          body: JSON.stringify({
            system_instruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig
          })
        }
      );
