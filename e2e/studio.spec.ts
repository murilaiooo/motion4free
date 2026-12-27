import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { editCaption, pickVideos, tab } from './ui';

test('falha ao salvar mantém a edição aberta e permite tentar novamente', async ({ page }) => {
  await page.goto('/');
  await pickVideos(page, 'e2e/fixtures/fala-com-pausas.webm');
  await expect(page.getByTestId('saved')).toBeVisible({ timeout: 30000 });
  await page.evaluate(() => {
    const proto = FileSystemFileHandle.prototype;
    const write = proto.createWritable;
    proto.createWritable = function (options) {
      if (this.name === 'project.json' && !sessionStorage.getItem('retry')) {
        return Promise.reject(new DOMException('Full', 'QuotaExceededError'));
      }
      return write.call(this, options);
    };
  });
  await editCaption(page, 'c1', 'Edição protegida');
  await expect(page.getByTestId('save-retry')).toBeVisible();
  await page.getByTestId('menu-close').click();
  await expect(page.getByTestId('save-guard')).toBeVisible({ timeout: 15000 });
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('save-guard')).toHaveCount(0);
  await expect(page.getByTestId('caption-c1')).toContainText('Edição protegida');
  await page.getByTestId('menu-close').click();
  await expect(page.getByTestId('save-guard')).toBeVisible({ timeout: 15000 });
  await page.evaluate(() => sessionStorage.setItem('retry', '1'));
  await page.getByTestId('retry-save').click();
  await expect(page.getByTestId('projects-title')).toBeFocused();
  const search = page.getByTestId('project-search');
  await search.fill('inexistente');
  await expect(page.getByTestId('project-open')).toHaveCount(0);
  await page.getByTestId('clear-search').click();
  await page.getByTestId('project-open').click();
  await tab(page, 'Legendas');
  await expect(page.getByTestId('caption-c1')).toContainText('Edição protegida');
  await expect(page.getByTestId('saved')).toBeVisible({ timeout: 30000 });
  await page.getByTestId('menu-close').click();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByTestId('jump-projects').click();
  await expect(page.getByTestId('projects-title')).toBeFocused();
});

test('vídeo longo abre no editor e volta à seleção de clipes', async ({ page }, info) => {
  const path = info.outputPath('long.webm');
  execFileSync('ffmpeg', ['-loglevel', 'error', '-f', 'lavfi', '-i', 'color=c=blue:s=320x180:r=10:d=122',
    '-f', 'lavfi', '-i', 'sine=frequency=320:duration=122', '-c:v', 'libvpx-vp9', '-deadline', 'realtime', '-c:a', 'libopus', path]);
  await page.goto('/?asr=clips');
  const style = page.getByTestId('preview-style');
  const first = await style.innerText();
  await page.getByTestId('preview-next').click();
  await expect(style).not.toHaveText(first);
  await page.getByTestId('long-file-input').setInputFiles(path);
  await expect(page.getByTestId('clip-maker')).toBeVisible({ timeout: 30000 });
  const cards = page.getByTestId('clip-card');
  await expect(cards.first()).toBeVisible();
  const count = await cards.count();
  await page.getByTestId('clips-follow-face').uncheck();
  await page.getByTestId('clip-edit').first().click();
  await expect(page.getByTestId('saved')).toBeVisible({ timeout: 60000 });
  await page.getByTestId('menu-close').click();
  await page.getByTestId('clips-resume-open').click();
  await expect(cards).toHaveCount(count);
});

test('prévia respeita movimento reduzido e para ao sair da tela', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const toggle = page.getByTestId('preview-play');
  const thumb = page.locator('.lp-phone canvas');
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await toggle.click();
  await expect(thumb).toHaveAttribute('data-playing', 'true');
  await page.getByTestId('jump-projects').click();
  await expect(thumb).toHaveAttribute('data-playing', 'false');
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(thumb).toHaveAttribute('data-playing', 'true');
  await toggle.click();
  await expect(thumb).toHaveAttribute('data-playing', 'false');
});
