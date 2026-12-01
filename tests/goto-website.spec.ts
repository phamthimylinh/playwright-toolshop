import { test, expect} from '@playwright/test';

test('goto website', async ({page}) => {
    await page.goto('/');

    await expect(page).toHaveTitle(/Practice Software Testing/);
})
