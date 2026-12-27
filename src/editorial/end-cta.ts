import { detectTextLanguage } from './translation-check';

export const CTA_EN: Readonly<Record<string, string>> = {
  'Siga para mais': 'Follow for more',
  'Segue pra mais': 'Follow for more',
  'Continue acompanhando': 'Keep watching',
  'Clique no link': 'Click the link',
  'siga para mais': 'follow for more',
  'Ouça o episódio completo': 'Listen to the full episode',
  'Salve para não esquecer': 'Save it for later',
  'Assista até o fim': 'Watch until the end',
  'Acompanhe as notícias': 'Follow the news',
  'Segue pro próximo nível': 'Follow for the next level',
  'Siga para a próxima página': 'Follow for the next page',
  'Salva e compartilha': 'Save and share',
  'Descubra mais': 'Discover more',
  'Saiba mais no link': 'Learn more at the link',
  'Compartilhe com alguém': 'Share with someone',
};

/** A língua da interface não determina o texto gravado no vídeo. */
export function automaticCta(text: string, transcript: string): string | null {
  const language = detectTextLanguage(transcript);
  if (language === 'pt') return text;
  if (language === 'en' && Object.hasOwn(CTA_EN, text)) return CTA_EN[text]!;
  return null;
}
