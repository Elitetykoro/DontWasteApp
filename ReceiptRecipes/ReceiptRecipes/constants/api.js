const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';

export async function scanReceiptImage(base64Image, mimeType) {
  const response = await fetch(ANTHROPIC_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: { type: 'base64', media_type: mimeType, data: base64Image },
            },
            {
              type: 'text',
              text: 'This is a grocery store receipt. Extract only the food and drink items (not cleaning products, toiletries, etc). Return ONLY a JSON array of ingredient name strings, lowercase, no quantities. Example: ["chicken breast","pasta","tomatoes"]. No other text.',
            },
          ],
        },
      ],
    }),
  });

  if (!response.ok) throw new Error('API request failed');

  const data = await response.json();
  const text = data.content.map((b) => b.text || '').join('');
  const clean = text.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
}

export async function generateRecipes(ingredients) {
  const response = await fetch(ANTHROPIC_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1500,
      messages: [
        {
          role: 'user',
          content: `I have these ingredients from my grocery receipt: ${ingredients.join(', ')}.
Suggest 3 quick & easy recipes (under 30 min) using mainly these ingredients.
Return ONLY valid JSON array, no markdown, no extra text:
[{"title":"...","time":"X min","desc":"one sentence description","ingredients":["ing1","ing2"],"steps":["step 1","step 2","step 3"]}]`,
        },
      ],
    }),
  });

  if (!response.ok) throw new Error('API request failed');

  const data = await response.json();
  const text = data.content.map((b) => b.text || '').join('');
  const clean = text.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
}
