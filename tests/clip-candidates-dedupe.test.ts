import { describe, expect, it } from 'vitest';
import { rankContextualMoments } from '../src/editorial/clip-candidates';
import type { Moment } from '../src/editorial/highlights';

const moment = (start: number, text: string, score: number) => ({ start, end: start + 30, text, title: '', score, reasons: [], wordCount: 40 }) as unknown as Moment;

describe('rankContextualMoments: same opening and same story is one clip (v0.48 test)', () => {
  it('keeps only the best of clips that open with the same question and tell the same thing', () => {
    const a = moment(0, 'Vale a pena voltar lá? Leonida mostrou o restaurante novo, comida caseira, preço justo e atendimento rápido.', 80);
    const b = moment(120, 'Vale a pena voltar lá? Leonida mostrou o restaurante novo, comida caseira e preço justo no centro.', 75);
    const c = moment(300, 'Vale a pena voltar lá? Ontem Leonida viajou para praia, pegou chuva, perdeu ônibus e voltou cansada.', 70);
    const picked = rankContextualMoments([a, b, c], 3);
    expect(picked.map((m) => m.start)).toEqual([0, 300]);
  });
});

it('rejects partial overlap but allows adjoining cuts', () => {
  const clips = [moment(0, 'A', 90), moment(29, 'B', 85), moment(30, 'C', 80)];
  expect(rankContextualMoments(clips, 3).map(m => m.start)).toEqual([0, 30]);
});
