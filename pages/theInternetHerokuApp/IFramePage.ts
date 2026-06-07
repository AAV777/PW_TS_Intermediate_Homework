import { expect, FrameLocator, Locator, Page } from "@playwright/test";
import { BasePage } from "../BasePage";

export class IFramePage extends BasePage {
    // Locators
    readonly iframeLocator: FrameLocator;
    readonly textEditor: Locator;

    constructor(page: Page) {
        super(page);
        // Targets the specific iframe by its ID on the Heroku page
        this.iframeLocator = page.frameLocator('#mce_0_ifr');
        // Targets the body inside that frame context where text is entered
        this.textEditor = this.iframeLocator.locator('#tinymce');
    }

    // Methods

    async goto() {
        await this.page.goto('/iframe');
    }

    async typeInEditor(text: string) {
        // 1. Ensure the editor body is visible
        await this.textEditor.waitFor({ state: 'visible' });
        
        // 2. Set the text value directly inside the HTML body context safely
        await this.textEditor.evaluate((el, val) => {
            el.innerHTML = val;
        }, text);
    }

    async assertEditorText(expectedText: string) {
        await expect(this.textEditor).toHaveText(expectedText);
    }
} 