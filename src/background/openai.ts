import { getOpenAIApiKey } from '../shared/storage';
import { Highlight } from '../shared/types';

export const summarizeHighlights = async (
  highlights: Highlight[]
): Promise<string> => {
  const apiKey = await getOpenAIApiKey();
  if (!apiKey) {
    throw new Error(
      'OpenAI API Key not found. Please set it in the extension options.'
    );
  }

  const combinedText = highlights.map((h) => `- ${h.text}`).join('\n');

  // Truncate if too long (rough estimate, 1 char ~= 0.25 tokens, limit to ~3000 tokens input)
  // This is a simple truncation, a better approach would be token counting
  const truncatedText =
    combinedText.length > 12000
      ? combinedText.substring(0, 12000) + '...'
      : combinedText;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content:
            'You are a helpful assistant that summarizes text highlights. Provide a concise summary of the following highlights in bullet points.',
        },
        {
          role: 'user',
          content: truncatedText,
        },
      ],
      max_tokens: 500,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(
      errorData.error?.message || 'Failed to fetch summary from OpenAI.'
    );
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || 'No summary generated.';
};
