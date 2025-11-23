import {
  deleteHighlight,
  getHighlights,
  saveHighlight,
} from '../shared/storage';
import { Message } from '../shared/types';
import { summarizeHighlights } from './gemini';

chrome.runtime.onMessage.addListener(
  (message: Message, _sender, sendResponse) => {
    const handleMessage = async () => {
      try {
        switch (message.type) {
          case 'SAVE_HIGHLIGHT':
            await saveHighlight(message.payload);
            sendResponse({ success: true });
            break;
          case 'GET_HIGHLIGHTS': {
            const highlights = await getHighlights();
            sendResponse({ success: true, data: highlights });
            break;
          }
          case 'DELETE_HIGHLIGHT':
            await deleteHighlight(message.payload.id);
            sendResponse({ success: true });
            break;
          case 'SUMMARIZE_HIGHLIGHTS': {
            const allHighlights = await getHighlights();
            if (allHighlights.length === 0) {
              sendResponse({
                success: false,
                error: 'No highlights to summarize.',
              });
              return;
            }
            const summary = await summarizeHighlights(allHighlights);
            sendResponse({ success: true, data: summary });
            break;
          }
          default:
            sendResponse({ success: false, error: 'Unknown message type' });
        }
      } catch (error) {
        console.error('Error handling message:', error);
        sendResponse({ success: false, error: (error as Error).message });
      }
    };

    handleMessage();
    return true; // Indicates async response
  }
);
