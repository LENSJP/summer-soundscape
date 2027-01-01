import { expect, test, type Page, type Route } from '@playwright/test';

const AMPLITUDE = 0.5;
const MASTER_GAIN = 0.7;

// One second of a 441 Hz sine as a 16-bit mono WAV. Its level is known, so volume can be asserted.
const tone = (() => {
  const rate = 44100;
  const wav = Buffer.alloc(44 + rate * 2);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(36 + rate * 2, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16); // fmt chunk size
  wav.writeUInt16LE(1, 20); // PCM
  wav.writeUInt16LE(1, 22); // mono
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt32LE(rate * 2, 28); // bytes per second
  wav.writeUInt16LE(2, 32); // bytes per frame
  wav.writeUInt16LE(16, 34); // bits per sample
  wav.write('data', 36);
  wav.writeUInt32LE(rate * 2, 40);
  for (let i = 0; i < rate; i++) {
    const sample = AMPLITUDE * Math.sin((2 * Math.PI * 441 * i) / rate);
    wav.writeInt16LE(Math.round(sample * 32767), 44 + i * 2);
  }
  return wav;
})();

const serveTone = (route: Route) => route.fulfill({ body: tone, contentType: 'audio/wav' });

// Answers sound requests only once the returned function is called.
async function holdSounds(page: Page) {
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/*.mp3', async (route) => {
    await released;
    await serveTone(route);
  });
  return release;
}

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
// Clicks from inside the page: Playwright's own multi-clicks sometimes repeat events in WebKit.
const rapidClicks = (page: Page, name: string, count: number) =>
  button(page, name).evaluate((element: HTMLButtonElement, count) => {
    for (let i = 0; i < count; i++) element.click();
  }, count);
const slider = (page: Page, name: string) => page.getByRole('slider', { name: `${name}の音量` });

// Peak level that reaches the speakers.
const level = (page: Page) =>
  page.evaluate(() => (window as unknown as { outputLevel: () => number }).outputLevel());

const expectLevel = (page: Page, volume: number) =>
  expect
    .poll(async () => Math.round((await level(page)) * 100) / 100)
    .toBeCloseTo(AMPLITUDE * MASTER_GAIN * (volume / 100), 1.5);

async function expectSilence(page: Page) {
  // Wait first: a sound that starts late must fail this check.
  await page.waitForTimeout(500);
  expect(await level(page)).toBeLessThan(0.001);
}

test.beforeEach(async ({ page }) => {
  // Attach a meter to everything the page connects to its audio output.
  await page.addInitScript(() => {
    const meters: AnalyserNode[] = [];
    // oxlint-disable-next-line typescript/unbound-method -- always called with an explicit `this`
    const connect = AudioNode.prototype.connect as (...args: unknown[]) => AudioNode;
    AudioNode.prototype.connect = function (this: AudioNode, ...args: unknown[]) {
      if (args[0] instanceof AudioDestinationNode) {
        const meter = new AnalyserNode(this.context);
        connect.call(this, meter);
        meters.push(meter);
      }
      return connect.apply(this, args);
    } as typeof AudioNode.prototype.connect;
    Object.assign(window, {
      outputLevel: () =>
        Math.max(
          0,
          ...meters.flatMap((meter) => {
            const samples = new Float32Array(meter.fftSize);
            meter.getFloatTimeDomainData(samples);
            return [...samples].map(Math.abs);
          })
        ),
    });
  });
  await page.route('**/*.mp3', serveTone);
});

test('plays at the volume shown and stops', async ({ page }) => {
  await page.goto('./');
  await button(page, '蝉').click();
  await expect(button(page, '蝉')).toHaveAttribute('aria-pressed', 'true');
  await expectLevel(page, 50);

  await slider(page, '蝉').fill('100');
  await expectLevel(page, 100);

  await button(page, '蝉').click();
  await expect(button(page, '蝉')).toHaveAttribute('aria-pressed', 'false');
  await expectSilence(page);
});

test('keeps a volume chosen before the first play', async ({ page }) => {
  await page.goto('./');
  await slider(page, '波').fill('20');
  await button(page, '波').click();
  await expectLevel(page, 20);
});

test('follows the last click while a sound is loading', async ({ page }) => {
  const release = await holdSounds(page);
  await page.goto('./');
  await rapidClicks(page, '蝉', 2); // play, stop
  await rapidClicks(page, '波', 3); // play, stop, play
  release();

  await expect(button(page, '波')).toHaveAttribute('aria-pressed', 'true');
  await expect(button(page, '蝉')).toHaveAttribute('aria-pressed', 'false');
  await expectLevel(page, 50); // one sound only

  await button(page, '波').click();
  await expectSilence(page);
});

test('starting over cancels a sound that is still loading', async ({ page }) => {
  const release = await holdSounds(page);
  await page.goto('./');
  await slider(page, '祭').fill('80');
  await button(page, '祭').click();
  await button(page, 'はじめから').click();
  await page.getByRole('button', { name: 'はじめから作り直す' }).click();
  release();

  await expectSilence(page);
  await expect(button(page, '祭')).toHaveAttribute('aria-pressed', 'false');
  await expect(slider(page, '祭')).toHaveValue('50');
});

test('recovers after a sound fails to load', async ({ page }) => {
  await page.route('**/*.mp3', (route) => route.abort(), { times: 1 });
  await page.goto('./');
  await button(page, 'プール').click();
  await expect(page.getByRole('alert')).toContainText('プール');
  await expect(button(page, 'プール')).toHaveAttribute('aria-pressed', 'false');

  await button(page, 'プール').click();
  await expectLevel(page, 50);
  await expect(page.getByRole('alert')).toBeEmpty();
});

test('loads every real sound only when it is played', async ({ page }) => {
  await page.unroute('**/*.mp3');
  const requested: string[] = [];
  page.on('request', (request) => {
    if (request.url().endsWith('.mp3')) requested.push(request.url());
  });
  await page.goto('./', { waitUntil: 'networkidle' });
  expect(requested).toEqual([]);

  const names = ['蝉', '波', '雷雨', '祭', '風鈴', 'プール', '飛行機', 'かき氷'];
  for (const name of names) {
    await button(page, name).click();
    await expect(button(page, name)).toHaveAttribute('aria-pressed', 'true');
    await expect(button(page, name)).not.toHaveAttribute('aria-busy', 'true');
  }
  expect(new Set(requested).size).toBe(names.length);
  await expect.poll(() => level(page)).toBeGreaterThan(0.001);
});

test('dialogs open, take focus and close without losing settings', async ({ page }) => {
  await page.goto('./');
  await slider(page, '波').fill('20');

  await button(page, '使い方').click();
  const guide = page.getByRole('dialog', { name: '使い方' });
  await expect(guide).toContainText('8つの夏の音');
  await expect(guide.getByRole('button', { name: '閉じる' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(guide).toBeHidden();

  await button(page, 'はじめから').click();
  const restart = page.getByRole('dialog', { name: 'はじめから' });
  // Pressing Enter right away must not delete anything.
  await expect(restart.getByRole('button', { name: 'キャンセルする' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(restart).toBeHidden();
  await expect(slider(page, '波')).toHaveValue('20');
});

test('clicking outside a dialog closes it without losing settings', async ({ page }) => {
  await page.goto('./');
  await slider(page, '波').fill('20');

  for (const name of ['使い方', 'はじめから']) {
    await button(page, name).click();
    const dialog = page.getByRole('dialog', { name });
    const { x, y } = (await dialog.boundingBox())!;
    await page.mouse.click(x + 5, y + 5); // the padding
    await expect(dialog).toBeVisible();
    await page.mouse.click(x - 5, y + 5); // the backdrop
    await expect(dialog).toBeHidden();
  }
  await expect(slider(page, '波')).toHaveValue('20');
});

test('fits a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('./');
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBe(320);

  const logo = await page.getByRole('img', { name: '夏の存在証明' }).boundingBox();
  const guide = await button(page, '使い方').boundingBox();
  expect(logo!.x + logo!.width).toBeLessThanOrEqual(guide!.x);

  // The longest name stays on one line, and both controls are large enough to touch.
  const name = await page.getByText('プール').boundingBox();
  expect(name!.height).toBeLessThan(30);
  expect((await button(page, 'プール').boundingBox())!.height).toBeGreaterThanOrEqual(40);
  expect((await slider(page, 'プール').boundingBox())!.width).toBeGreaterThan(90);

  await button(page, 'はじめから').click();
  const choice = await page.getByRole('button', { name: 'はじめから作り直す' }).boundingBox();
  expect(choice!.x).toBeGreaterThanOrEqual(16);
  expect(choice!.x + choice!.width).toBeLessThanOrEqual(304);
});
