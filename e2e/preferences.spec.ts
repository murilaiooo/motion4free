import { expect, test } from '@playwright/test';
import { settings } from './ui';

test('transcrição aceita chave temporária sem alterar o assistente nem autorizar áudio', async ({ page }) => {
  await page.goto('/');
  await settings(page, 'ia');
  await page.getByTestId('go-captions').click();
  await expect(page.getByTestId('asr-more')).not.toHaveAttribute('open', '');
  await page.getByTestId('asr-kind-api').check();
  const secret = 'gsk_synthetic-only-test';
  await page.getByTestId('audio-key').fill(secret);
  await page.getByTestId('audio-use-key').click();
  await expect(page.getByTestId('asr-audio-consent')).not.toBeChecked();
  await expect(page.getByTestId('asr-status')).toContainText('autorizar');
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(secret);
  await settings(page,'ia');
  await expect(page.getByTestId('ai-rules')).toBeChecked();
});

test('trocar de serviço durante a consulta preserva a escolha em uso', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('m4f-ia', JSON.stringify({mode:'provedor', provider:'groq', remote:{id:'sample', label:'Sample', pricing:'gratis'}})));
  await page.reload();
  await settings(page, 'ia');
  await page.getByTestId('provider-openrouter').click();
  await expect(page.getByTestId('provider-panel-openrouter')).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('m4f-ia')!).remote.id)).toBe('sample');
  await page.getByTestId('current-provider').click();
  await expect(page.getByTestId('provider-panel-groq')).toBeVisible();
});

for(const width of [375, 1280]) test('configurações sem rolagem lateral em ' + width, async ({ page }) => {
  await page.setViewportSize({width,height:800});
  await page.goto('/');
  for(const id of ['ia','transcricao','editor','privacidade','armazenamento','sobre'] as const) {
    await settings(page,id);
    const section = page.getByTestId('settings-section-'+id);
    if(id==='ia') {
      await page.getByTestId('ai-key').check();
      await page.getByTestId('provider-openrouter').click();
    }
    expect(await section.evaluate(el => el.scrollWidth - el.clientWidth), id).toBeLessThanOrEqual(1);
  }
});

test('configuração em inglês identifica o serviço e explica a transcrição local', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('m4f-idioma', 'en'));
  await page.goto('/');
  await settings(page, 'ia');
  await page.getByTestId('ai-key').check();
  await page.getByTestId('provider-openrouter').click();
  await expect(page.getByTestId('provider-panel-openrouter')).toContainText('Your key · OpenRouter');
  await settings(page, 'transcricao');
  await expect(page.getByTestId('asr-status')).toContainText('Local transcription');
  await settings(page, 'privacidade');
  await expect(page.getByTestId('privacy-audio')).toContainText('(stays here)');
});
