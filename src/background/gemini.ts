import { getGeminiApiKey } from '../shared/storage';
import { Highlight } from '../shared/types';

export const summarizeHighlights = async (
  highlights: Highlight[]
): Promise<string> => {
  const apiKey = await getGeminiApiKey();
  if (!apiKey) {
    throw new Error(
      'Gemini API Key not found. Please set it in the extension options.'
    );
  }

  const combinedText = highlights.map((h) => `- ${h.text}`).join('\n');

  // Truncate if too long (rough estimate, keep under Gemini's context limits)
  const truncatedText =
    combinedText.length > 10000
      ? combinedText.substring(0, 10000) + '...'
      : combinedText;
  console.log(truncatedText)
  const prompt = `Please provide a concise summary of these text highlights in bullet points:

${truncatedText}

Summary:`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 500,
        },
      }),
    }
  );

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(
      errorData.error?.message || 'Failed to fetch summary from Gemini.'
    );
  }

  const data = await response.json();
  const summary = data.candidates?.[0]?.content?.parts?.[0]?.text;
  
  if (!summary) {
    throw new Error('No summary generated from Gemini.');
  }

  return summary.trim();
};