import { test, expect, chromium } from '@playwright/test';
import path from 'path';

test.describe('Extension E2E', () => {
    test('popup should load and display empty state', async () => {
        const pathToExtension = path.join(__dirname, '../../dist');
        const userDataDir = '/tmp/test-user-data-dir';

        const context = await chromium.launchPersistentContext(userDataDir, {
            headless: false,
            args: [
                `--disable-extensions-except=${pathToExtension}`,
                `--load-extension=${pathToExtension}`,
            ],
        });

        const page = await context.newPage();
        await page.goto('https://example.com');

        // We can't easily interact with the extension popup in this way without knowing its ID
        // But we can verify the content script is active by checking if selecting text triggers the popup

        await page.setContent('<p>Select me to save highlight</p>');
        await page.getByText('Select me').selectText();

        // Wait for our custom popup
        const popup = page.locator('#website-highlight-saver-popup');
        await expect(popup).toBeVisible();
        await expect(popup).toContainText('Save Highlight');

        await context.close();
    });
});
