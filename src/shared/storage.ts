import { Highlight } from './types';

export const getHighlights = async (): Promise<Highlight[]> => {
  const result = await chrome.storage.local.get('highlights');
  return (result.highlights as Highlight[]) || [];
};

export const saveHighlight = async (highlight: Highlight): Promise<void> => {
  const highlights = await getHighlights();
  // Avoid duplicates if needed, but for now just prepend
  const newHighlights = [highlight, ...highlights];
  await chrome.storage.local.set({ highlights: newHighlights });
};

export const deleteHighlight = async (id: string): Promise<void> => {
  const highlights = await getHighlights();
  const newHighlights = highlights.filter((h) => h.id !== id);
  await chrome.storage.local.set({ highlights: newHighlights });
};

export const getGeminiApiKey = async (): Promise<string | undefined> => {
  const result = await chrome.storage.local.get('geminiApiKey');
  return result.geminiApiKey as string | undefined;
};

export const setGeminiApiKey = async (apiKey: string): Promise<void> => {
  await chrome.storage.local.set({ geminiApiKey: apiKey });
};

// Keep old functions for backward compatibility, but mark as deprecated
/** @deprecated Use getGeminiApiKey instead */
export const getOpenAIApiKey = getGeminiApiKey;

/** @deprecated Use setGeminiApiKey instead */
export const setOpenAIApiKey = setGeminiApiKey;
