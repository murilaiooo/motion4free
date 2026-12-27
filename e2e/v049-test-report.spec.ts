import { expect, test } from '@playwright/test';
import { editCaption, pickVideos, tab } from './ui';

const FIXTURE = 'e2e/fixtures/fala-com-pausas.webm';

// v0.49: correções do relatório de teste da v0.48 (exportação M4F-405, "corrigir todas", voltar ao início).

test('after fixing a word by hand, offers to fix the same word in the other captions', async ({ page }) => {
  await page.goto('/');
  await pickVideos(page, FIXTURE);
  await expect(page.getByTestId('out-duration')).toBeVisible({ timeout: 60_000 });
  // o mesmo erro de reconhecimento em duas legendas, como "mochan" (Motion4Free) no teste da v0.48
  const ids = await page.evaluate(() => {
    const m4f = (window as any).__m4f;
    const plan = m4f.plan;
    const texts = ['tudo no mochan', 'o mochan é grátis'];
    m4f.setPlan({ ...plan, captions: plan.captions.map((c: { text: string }, i: number) => (i < 2 ? { ...c, text: texts[i] } : c)) });
    return plan.captions.slice(0, 2).map((c: { id: string }) => c.id) as string[];
  });
  await editCaption(page, ids[0]!, 'tudo no Motion');
  const banner = page.getByTestId('caption-repeat');
  await expect(banner).toBeVisible();
  await banner.locator('[data-repeat="apply"]').click();
  await expect(banner).toBeHidden();
  const after = await page.evaluate(() => (window as any).__m4f.plan.captions.map((c: { text: string }) => c.text).join(' | '));
  expect(after).toContain('tudo no Motion | o Motion é grátis');
  // desfazer volta só o lote do "corrigir todas"; a primeira correção continua
  await page.getByTestId('undo').click();
  const undone = await page.evaluate(() => (window as any).__m4f.plan.captions.map((c: { text: string }) => c.text).join(' | '));
  expect(undone).toContain('tudo no Motion | o mochan é grátis');
});

test('going back home during the setup keeps the preparation and offers to continue', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('file-input').setInputFiles(FIXTURE);
  await expect(page.getByTestId('setup-shell')).toBeVisible();
  await page.getByTestId('setup-back').click();
  const resume = page.getByTestId('prep-resume');
  await expect(resume).toBeVisible();
  await expect(resume).toContainText(/Preparando|pronto/);
  await resume.getByTestId('prep-resume-open').click();
  await expect(page.getByTestId('setup-shell')).toBeVisible();
  await page.getByTestId('setup-skip').click();
  await expect(page.getByTestId('out-duration')).toBeVisible({ timeout: 60_000 });
});

test('exports even when the last piece was rounded past the end of the video (M4F-405 in the v0.48 test)', async ({ page }) => {
  await page.goto('/');
  await pickVideos(page, FIXTURE);
  await expect(page.getByTestId('out-duration')).toBeVisible({ timeout: 60_000 });
  // reproduz o plano do teste: o fim do último pedaço passa 0,3 ms do fim do arquivo
  const ok = await page.evaluate(() => {
    const m4f = (window as any).__m4f;
    if (!m4f?.setPlan) return false;
    const plan = m4f.plan;
    const clip = plan.clips[0];
    const segments = plan.segments.map((s: { srcStart: number; srcEnd: number }, i: number, all: unknown[]) => i === all.length - 1 ? { ...s, srcEnd: clip.duration + 0.0004 } : s);
    m4f.setPlan({ ...plan, segments });
    return true;
  });
  test.skip(!ok, 'o build de teste não expõe setPlan');
  await page.getByTestId('export').click();
  await expect(page.getByTestId('download')).toBeVisible({ timeout: 120_000 });
  await expect(page.getByTestId('error-M4F-405')).toHaveCount(0);
  await expect(page.locator('[data-export-size="small"]')).toBeVisible();
});

test('multi-word correction updates other captions and the generated opening', async ({ page }) => {
  await page.goto('/');
  await pickVideos(page, FIXTURE);
  await expect(page.getByTestId('out-duration')).toBeVisible({ timeout: 60000 });
  const id = await page.evaluate(() => {
    const api = (window as any).__m4f;
    const plan = api.plan;
    const captions = plan.captions.map((c: { text: string }, i: number) => i < 2 ? { ...c, text: 'Motion Coafe Frei,' } : c);
    api.setPlan({ ...plan, captions, scenes: [{ id: 'opening', kind: 'kinetic-title', start: captions[0].start, end: captions[0].end, text: 'Motion Coafe Frei' }] });
    return captions[0].id;
  });
  await editCaption(page, id, 'Motion 4Free,');
  await page.locator('[data-repeat="apply"]').click();
  const result = await page.evaluate(() => {
    const plan = (window as any).__m4f.plan;
    return [plan.captions[1].text, plan.scenes[0].text];
  });
  expect(result).toEqual(['Motion 4Free,', 'Motion 4Free']);
});
