import { expect, test } from '@playwright/test';

// Extra pages of the site for practising frames and shadow DOM. They need no login.
test.describe('Practice pages', () => {
  test('PRACTICE-01: frames: every nested frame shows its content', async ({ page }) => {
    await page.goto('/frames/frame.html');
    const content = page.frameLocator('frame[name="contentFrame"]');

    await expect(content.frameLocator('frame[name="headerFrame"]').getByRole('heading')).toHaveText(
      'Welcome to My Website',
    );
    await expect(content.frameLocator('frame[name="leftFrame"]').getByRole('heading')).toHaveText(
      'Navigation',
    );
    await expect(
      content.frameLocator('frame[name="mainFrame"]').getByRole('heading', { level: 1 }),
    ).toHaveText('Merchant Detail');
  });

  test('PRACTICE-02: iframes: every nested iframe shows its content', async ({ page }) => {
    await page.goto('/frames/iframe.html');
    const content = page.frameLocator('iframe[name="contentFrame"]');

    await expect(content.frameLocator('#header').getByRole('heading')).toHaveText(
      'Welcome to My Website',
    );
    await expect(content.frameLocator('#sidebar').getByRole('heading')).toHaveText('Navigation');
    await expect(content.frameLocator('#main').getByRole('heading', { level: 1 })).toHaveText(
      'Merchant Detail',
    );
  });

  test('PRACTICE-03: shadow DOM: page styles do not reach the shadow card', async ({ page }) => {
    await page.goto('/shadow-dom/index.html');
    await page.locator('#shadow-root').click();

    const lightCard = page.getByText('I am the LIGHT DOM card');
    const shadowCard = page.locator('#shadow-host #shadow-paragraph');
    await expect(shadowCard).toContainText('I am the SHADOW DOM card');
    const color = (element: Element) => getComputedStyle(element).color;
    expect(await shadowCard.evaluate(color)).not.toBe(await lightCard.evaluate(color));
  });

  test('PRACTICE-04: shadow DOM: closed mode hides the content from scripts', async ({ page }) => {
    await page.goto('/shadow-dom/shadow-root.html?modeOpen=false');

    await expect(page.locator('#mode-indicator')).toHaveText('closed');
    expect(await page.locator('#shadow-host').evaluate((host) => host.shadowRoot)).toBeNull();
  });

  test('PRACTICE-05: shadow DOM: nested shadow roots are reachable', async ({ page }) => {
    await page.goto('/shadow-dom/index.html');
    await page.locator('#nested-shadow-root').click();

    await expect(page.locator('#outer-paragraph')).toContainText('OUTER shadow root');
    await expect(page.locator('#inner #inner-paragraph')).toContainText('INNER shadow root');
  });

  test('PRACTICE-06: mixed: iframe inside a shadow root', async ({ page }) => {
    await page.goto('/mixed-nesting/index.html');
    await page.locator('#iframe-in-shadow').click();

    await expect(page.frameLocator('#shadow-host #nested-iframe').getByRole('button')).toHaveText(
      'Iframe Button',
    );
  });

  test('PRACTICE-07: mixed: shadow root inside an iframe', async ({ page }) => {
    await page.goto('/mixed-nesting/index.html');
    await page.locator('#shadow-in-iframe').click();

    await expect(page.frameLocator('#content-iframe').locator('#shadow-button')).toHaveText(
      'Shadow Button (in iframe)',
    );
  });

  test('PRACTICE-08: mixed: content six levels deep', async ({ page }) => {
    await page.goto('/mixed-nesting/index.html');
    await page.locator('#deep-nested').click();

    await expect(
      page
        .frameLocator('#level-2-iframe')
        .frameLocator('#level-4-iframe')
        .frameLocator('#level-6-iframe')
        .locator('#deepest-button'),
    ).toHaveText('Deepest Button');
  });
});
