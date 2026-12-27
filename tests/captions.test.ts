import { describe, expect, it } from 'vitest';
import { DOCUMENTAL, NEON, POP } from '../src/core/presets';
import { buildCaptions, captionOptionsFor } from '../src/editorial/captions';

const w = (id: string, text: string, start: number, end: number) => ({ id, text, start, end });

describe('buildCaptions', () => {
  it('agrupa palavras e quebra no ponto final', () => {
    const words = [w('1', 'Hoje', 0, 0.3), w('2', 'eu', 0.3, 0.4), w('3', 'acordei.', 0.4, 0.9), w('4', 'Depois', 1.0, 1.3)];
    const caps = buildCaptions(words, [{ srcStart: 0, srcEnd: 2 }]);
    expect(caps.map((c) => c.text)).toEqual(['Hoje eu acordei.', 'Depois']);
  });

  it('respeita o limite de caracteres', () => {
    const words = [w('1', 'paralelepípedo', 0, 0.5), w('2', 'extraordinário', 0.5, 1)];
    const caps = buildCaptions(words, [{ srcStart: 0, srcEnd: 2 }]);
    expect(caps).toHaveLength(2);
  });

  it('desloca para o tempo editado e descarta palavras cortadas', () => {
    const words = [w('1', 'antes', 0, 0.5), w('2', 'cortada', 1.2, 1.6), w('3', 'depois', 2.1, 2.5)];
    const caps = buildCaptions(words, [
      { srcStart: 0, srcEnd: 1 },
      { srcStart: 2, srcEnd: 3 },
    ]);
    expect(caps.flatMap((c) => c.wordIds)).toEqual(['1', '3']);
    expect(caps[1]!.start).toBeCloseTo(1.1, 5);
  });
});

describe('legendas por estilo e tempo de cada palavra', () => {
  const words = [w('1', 'Isso', 0, 0.3), w('2', 'muda', 0.3, 0.6), w('3', 'tudo', 0.6, 0.9), w('4', 'na', 0.9, 1.0), w('5', 'sua', 1.0, 1.2), w('6', 'vida', 1.2, 1.5)];
  it('guarda o início de cada palavra no tempo editado', () => {
    const caps = buildCaptions(words.slice(0, 3), [{ srcStart: 0, srcEnd: 2 }]);
    expect(caps[0]!.wordStarts).toEqual([0, 0.3, 0.6]);
  });
  it('limite de palavras por legenda vem do estilo', () => {
    const caps = buildCaptions(words, [{ srcStart: 0, srcEnd: 2 }], captionOptionsFor(POP));
    expect(caps.map((c) => c.text)).toEqual(['Isso muda tudo', 'na sua vida']);
    const long = buildCaptions(words, [{ srcStart: 0, srcEnd: 2 }], captionOptionsFor(DOCUMENTAL));
    expect(long.map((c) => c.text)).toEqual(['Isso muda tudo na sua vida']);
  });
  it('não deixa uma palavra sozinha no fim da frase (v0.7)', () => {
    const ws = [w('1', 'Três', 0, 0.3), w('2', 'dicas', 0.3, 0.6), w('3', 'rápidas.', 0.6, 1.0), w('4', 'Primeira', 1.2, 1.5), w('5', 'dica', 1.5, 1.8), w('6', 'aqui', 1.8, 2.0), w('7', 'agora', 2.0, 2.2), w('8', 'mesmo', 2.2, 2.4)];
    const caps = buildCaptions(ws, [{ srcStart: 0, srcEnd: 3 }], captionOptionsFor(NEON));
    expect(caps.map((c) => c.text)).toEqual(['Três dicas rápidas.', 'Primeira dica', 'aqui agora mesmo']);
  });
});

describe('buildCaptions: última palavra da frase não fica sozinha', () => {
  it('pelo limite de letras também (v0.41.1: "Três dicas | rápidas.")', () => {
    const words = [w('1', 'Três', 0, 0.4), w('2', 'dicas', 0.4, 0.8), w('3', 'rápidas.', 0.8, 1.3)];
    const caps = buildCaptions(words, [{ srcStart: 0, srcEnd: 2 }], { maxChars: 18, maxWords: 3, maxDurationSec: 1.6 });
    expect(caps.map((c) => c.text)).toEqual(['Três dicas rápidas.']);
  });
});

it('não estica a palavra interrompida até uma cópia posterior', () => {
  const words = [w('1', 'teste', 0.2, 0.8)];
  const caps = buildCaptions(words, [{ srcStart: 0, srcEnd: 0.4 }, { srcStart: 0, srcEnd: 1 }]);
  expect(caps).toHaveLength(1);
  expect(caps[0]!.start).toBeCloseTo(0.6);
  expect(caps[0]!.end).toBeCloseTo(1.2);
  expect(buildCaptions(words, [{ srcStart: 0, srcEnd: 0.4 }, { srcStart: 0.4, srcEnd: 1 }])[0]!.text).toBe('teste');
});

it('separa as legendas quando o vídeo salta para outra fala', () => {
  expect(buildCaptions([w('1','um',0,0.3), w('2','dois',3,3.3)], [
    { srcStart: 0, srcEnd: 0.3 }, { srcStart: 3, srcEnd: 3.3 },
  ]).map(c => c.text)).toEqual(['um', 'dois']);
});

it('mantém correções distintas nas cópias quando outro estilo encurta as legendas', () => {
  const words = [w('a','um',0,0.2), w('b','dois',0.2,0.4)];
  const segments = Array(2).fill({ srcStart: 0, srcEnd: 0.4 });
  const previous = buildCaptions(words, segments);
  previous[0]!.text = 'Um só';
  previous[1]!.text = 'Outro';
  const caps = buildCaptions(words, segments, { maxChars: 2, maxWords: 1, maxDurationSec: 0.2 }, [], previous);
  expect(caps.map(c => c.text)).toEqual(['Um só', 'Outro']);
});

it('uma junção entre arquivos sempre inicia outra legenda', () => {
  const clips = ['a','b'].map(id => ({ id, duration: 0.2, name: id, framing: null }));
  const segments = [{ srcStart: 0, srcEnd: 0.2 }, { srcStart: 0.2, srcEnd: 0.4 }];
  expect(buildCaptions([w('a','um',0,0.2), w('b','dois',0.2,0.4)], segments, undefined, clips)).toHaveLength(2);
});

it('mantém a preposição junto do substantivo sem violar os limites da legenda', () => {
  const words = 'O objetivo principal da ciência é entender'.split(' ').map((text, i) => w(String(i), text, i * 0.2, (i + 1) * 0.2));
  const caps = buildCaptions(words, [{ srcStart: 0, srcEnd: 2 }], { maxChars: 24, maxWords: 4, maxDurationSec: 1.8 });
  expect(caps.map(c => c.text)).toEqual(['O objetivo principal', 'da ciência é entender']);
});
