import { test, expect } from '@playwright/test';
import { AlertsPage } from '../pages/theInternetHerokuApp/AlertsPage';
import { ModalsPage } from '../pages/theInternetHerokuApp/ModalsPage';
import { WindowsPage } from '../pages/theInternetHerokuApp/WindowsPage';
import { UploadPage } from '../pages/theInternetHerokuApp/UploadPage';
import { DownloadPage } from '../pages/theInternetHerokuApp/DownloadPage';
import { NestedFrames } from '../pages/theInternetHerokuApp/NestedFrames';
import { IFramePage } from '../pages/theInternetHerokuApp/IFramePage';

test.describe('JS Dialogs', () => {
    test('waitForEvent dialog - inspect type and message before handling', async ({ page }) => {
        const alertsPage = new AlertsPage(page);

        await alertsPage.goto();

        const dialogPromise = page.waitForEvent('dialog');

        alertsPage.clickAlertButton();

        const dialog = await dialogPromise;

        await alertsPage.assertDialogType(dialog, 'alert');
        await alertsPage.assertDialogMessage(dialog, 'I am a JS Alert');

        await dialog.accept();

        await alertsPage.assertResult('You successfully clicked an alert');
    });
    
    test('Confirm dialog - User accepts', async ({ page }) => {
        const alertsPage = new AlertsPage(page);
        await alertsPage.goto();

        // 1. Set up the listener first
        page.once('dialog', async (dialog) => {
            await alertsPage.assertDialogType(dialog, 'confirm');
            await alertsPage.assertDialogMessage(dialog, 'I am a JS Confirm');
            
            await dialog.accept();
        });

        await alertsPage.clickConfirmButton();
        await alertsPage.assertResult('You clicked: Ok');
    });

    test('Confirm dialog - User dismisses', async ({ page }) => {
        const alertsPage = new AlertsPage(page);
        await alertsPage.goto();

        page.once('dialog', async (dialog) => {
            await alertsPage.assertDialogType(dialog, 'confirm');
            await alertsPage.assertDialogMessage(dialog, 'I am a JS Confirm');
            await dialog.dismiss(); // Cancels it
        });

        await alertsPage.clickConfirmButton();
        await alertsPage.assertResult('You clicked: Cancel');
    });

    test('Prompt dialog - Type value and accept', async ({ page }) => {
        const alertsPage = new AlertsPage(page);
        await alertsPage.goto();

        const textToType = 'Playwright Automation';

        page.once('dialog', async (dialog) => {
            await alertsPage.assertDialogType(dialog, 'prompt');
            await alertsPage.assertDialogMessage(dialog, 'I am a JS prompt');
            await dialog.accept(textToType); // Inputs text and accepts
        });

        await alertsPage.clickPromptButton();
        await alertsPage.assertResult(`You entered: ${textToType}`);
    });
});


test.describe('DOM Modals', () => {
    test('cliking the Close button hides the DOM Modal', async ({ page }) => {
        const modalsPage = new ModalsPage(page);

        await modalsPage.goto();
        await modalsPage.assertModalVisible();
        await modalsPage.clickCloseModalButton();
        await modalsPage.assertModalHidden();
    });
});

test.describe('File upload and file download', () => {
    test('File upload', async ({ page }) => {
        const uploadPage = new UploadPage(page);
        await uploadPage.goto();

        await uploadPage.uploadFile('utils/uploadExample.txt');
        await uploadPage.clickUploadButton();

        await uploadPage.assertUploadSuccess();
        await uploadPage.assertUploadedFileName('uploadExample.txt');
    });

    test('File download', async ({ page }) => {
        const downloadPage = new DownloadPage(page);
        await downloadPage.goto();

        const [download] = await Promise.all([
            page.waitForEvent('download'),
            downloadPage.clickFirstFileLink()
        ]);

        console.log(download)

        await downloadPage.asertFileSaved(download);
        
    });
});

test.describe('New Windows / Popups', () => {
    test('Capture the new window / popup before it opens', async ({ page }) => {
        const windowsPage = new WindowsPage(page);

        await windowsPage.goto();

        const [popup] = await Promise.all([
            page.waitForEvent('popup'),
            windowsPage.clickNewWindowLink()
        ]);

        await popup.waitForLoadState();
        
        const newWindowPage = new WindowsPage(popup);
        await newWindowPage.assertPageHeading('New Window');
    });
});

test.describe('Nested frames and iFrames', () => {
    test('Nested frames', async ({ page }) => {
        const nestedFrames = new NestedFrames(page);

        await nestedFrames.goto();

        await nestedFrames.assertFrameContains('frame-left', 'LEFT');
        await nestedFrames.assertFrameContains('frame-middle', 'MIDDLE');
        await nestedFrames.assertFrameContains('frame-right', 'RIGHT');
    });
    test('Rich Text Editor inside iFrame', async ({ page }) => {
        const iframePage = new IFramePage(page);

        await iframePage.goto();

        const customMessage = 'Playwright intermediate automation framework works perfectly!';

        // Interacts purely inside the frame context
        await iframePage.typeInEditor(customMessage);
        
        // Verifies the content inside the frame context
        await iframePage.assertEditorText(customMessage);
    });
});
