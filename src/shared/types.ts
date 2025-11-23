export interface Highlight {
  id: string;
  text: string;
  url: string;
  pageTitle?: string;
  createdAt: number; // Timestamp
}

export type Message =
  | { type: 'SAVE_HIGHLIGHT'; payload: Highlight }
  | { type: 'GET_HIGHLIGHTS' }
  | { type: 'DELETE_HIGHLIGHT'; payload: { id: string } }
  | { type: 'SUMMARIZE_HIGHLIGHTS' };

export interface StorageSchema {
  highlights: Highlight[];
  openaiApiKey?: string;
}
