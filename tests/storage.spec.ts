import { describe, it, expect, vi, beforeEach } from 'vitest';
import { saveHighlight, getHighlights, deleteHighlight } from '../src/shared/storage';
import { Highlight } from '../src/shared/types';

// Mock chrome.storage.local
const storageMock = {
    get: vi.fn(),
    set: vi.fn(),
};

global.chrome = {
    storage: {
        local: storageMock,
    },
} as any;

describe('Storage Helpers', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('getHighlights should return empty array if no highlights', async () => {
        storageMock.get.mockResolvedValue({});
        const result = await getHighlights();
        expect(result).toEqual([]);
    });

    it('getHighlights should return stored highlights', async () => {
        const mockHighlights: Highlight[] = [
            { id: '1', text: 'test', url: 'http://test.com', createdAt: 123 },
        ];
        storageMock.get.mockResolvedValue({ highlights: mockHighlights });
        const result = await getHighlights();
        expect(result).toEqual(mockHighlights);
    });

    it('saveHighlight should add highlight to storage', async () => {
        storageMock.get.mockResolvedValue({ highlights: [] });
        const newHighlight: Highlight = { id: '1', text: 'test', url: 'http://test.com', createdAt: 123 };

        await saveHighlight(newHighlight);

        expect(storageMock.set).toHaveBeenCalledWith({
            highlights: [newHighlight],
        });
    });

    it('deleteHighlight should remove highlight from storage', async () => {
        const mockHighlights: Highlight[] = [
            { id: '1', text: 'test', url: 'http://test.com', createdAt: 123 },
            { id: '2', text: 'test2', url: 'http://test.com', createdAt: 124 },
        ];
        storageMock.get.mockResolvedValue({ highlights: mockHighlights });

        await deleteHighlight('1');

        expect(storageMock.set).toHaveBeenCalledWith({
            highlights: [mockHighlights[1]],
        });
    });
});
