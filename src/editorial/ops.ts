import { correctionTerms, findCaptions } from './transcript';
import { sceneKeys } from './elements';
import { sceneEditIsEmpty } from '../core/edits';
import { AppError } from '../core/errors';
import type { Caption, EditPlan, Segment, TimeRange, Word } from '../core/types';
import { isSourceOrdered, outputDuration } from '../engine/timeline';
import { clipJoins, splitAtClips } from '../engine/clips';
import { presetById } from '../core/presets';
import type { StyleDNA } from '../core/style';
import type { CreativeBrief, Hook } from '../core/brief';
import { applyLook, effectiveForbid, sceneOptionsFor, styleForBrief } from './brief-apply';
import { retimeCuts } from './cuts';
import { buildCaptions, captionOptionsFor } from './captions';
import { findHooks, pickHook } from './hooks';
import { proposeScenes } from './selector';
import type { RangeRequest } from './range-interpret';
import { applyRangeRequest, assertCaptionEditable, assertSegmentsKeepLocks, reapplyRanges, type RangeTarget } from './ranges';
import { sourcePlanForRebuild } from './subtitle-translation';
import { applyReference } from './reference';
import { withRecipe } from './recipe-apply';
import type { ReferencePalette } from '../core/types';
import { preserveManualScenes } from './scene-preservation';

/**
 * Operações de edição da Fase 2. Todas são puras: recebem um plano e devolvem outro
 * (ou o mesmo objeto quando nada muda, para não criar entrada vazia no histórico).
 */

/** Dados que não mudam durante a edição e que as operações precisam consultar. */
export interface EditContext {
  durationSec: number;
  words: Word[];
}

/** Menor trecho mantido entre dois cortes, e menor corte que vale a pena manter. */
export const MIN_KEEP_SEC = 0.1;
export const MIN_CUT_SEC = 0.05;
const EPS = 0.0005;
const MAX_CAPTION_CHARS = 120;

const ms = (x: number) => Math.round(x * 1000) / 1000;

/** Cortes = partes do original fora de todos os trechos mantidos, em ordem. */
export function listCuts(segments: Segment[], durationSec: number): TimeRange[] {
  const cuts: TimeRange[] = [];
  let cursor = 0;
  // pedaços fora de ordem ou colados duas vezes (v0.17): o corte é o que nenhum pedaço usa
  for (const s of isSourceOrdered(segments) ? segments : [...segments].sort((a, b) => a.srcStart - b.srcStart)) {
    if (s.srcStart - cursor > EPS) cuts.push({ start: cursor, end: s.srcStart });
    cursor = Math.max(cursor, s.srcEnd);
  }
  if (durationSec - cursor > EPS) cuts.push({ start: cursor, end: durationSec });
  return cuts;
}

/** Inverso de listCuts: os trechos mantidos são o que sobra entre os cortes. */
export function segmentsFromCuts(cuts: TimeRange[], durationSec: number): Segment[] {
  const segments: Segment[] = [];
  let cursor = 0;
  for (const c of [...cuts].sort((a, b) => a.start - b.start)) {
    if (c.start - cursor > EPS) segments.push({ srcStart: ms(cursor), srcEnd: ms(c.start) });
    cursor = Math.max(cursor, c.end);
  }
  if (durationSec - cursor > EPS) segments.push({ srcStart: ms(cursor), srcEnd: ms(durationSec) });
  return segments;
}

/** Legendas pelas palavras, no tamanho do estilo; preserva cada correção cuja fala continua inteira. */
function rebuildCaptions(plan: EditPlan, ctx: EditContext, segments: Segment[], style: StyleDNA): Caption[] {
  return buildCaptions(ctx.words, segments, captionOptionsFor(style), plan.clips, plan.captions);
}

/**
 * Cenas são derivadas (palavras + trechos + estilo) enquanto não há edição manual de cenas.
 * Sem palavras (transcrição falhou ou projeto antigo sem cenas novas), mantém as cenas que existem, recortadas.
 */
function rebuildScenes(plan: EditPlan, ctx: EditContext, segments: Segment[], style: StyleDNA, brief: CreativeBrief = plan.brief): EditPlan['scenes'] {
  if (ctx.words.length > 0) return proposeScenes(ctx.words, segments, style, { ...sceneOptionsFor(brief), joins: clipJoins(segments, plan.clips) });
  const total = outputDuration(segments);
  return plan.scenes.map((s) => ({ ...s, end: Math.min(s.end, total) })).filter((s) => s.end > s.start);
}

/**
 * Troca os trechos mantidos e reconstrói legendas e cenas pelas palavras.
 * Legenda cujo grupo de palavras não mudou mantém o texto editado.
 */
export function withSegments(plan: EditPlan, ctx: EditContext, input: Segment[]): EditPlan {
  plan = sourcePlanForRebuild(plan);
  // um trecho nunca atravessa dois clipes (v0.14): a emenda entre arquivos é sempre uma emenda do plano
  const segments = splitAtClips(input, plan.clips);
  if (segments.length === 0) throw new AppError('CORTE_TOTAL');
  assertSegmentsKeepLocks(plan, segments);
  return reapplyRanges({ ...plan, segments, captions: rebuildCaptions(plan, ctx, segments, plan.style), scenes: rebuildScenes(plan, ctx, segments, plan.style) }, ctx.words);
}

/** Ordem explícita: preset → briefing (incluindo cor de marca) → imagem escolhida. Remover a imagem restaura o briefing. */
export function planStyle(preset: StyleDNA, brief: CreativeBrief, reference: ReferencePalette | null): StyleDNA {
  return applyReference(applyLook(styleForBrief(preset, brief), brief.look, effectiveForbid(brief)), reference);
}

/** Refaz legendas e cenas do vídeo inteiro com o estilo e o pedido atuais (trechos reaplicados por cima). */
export function rebuildAll(plan: EditPlan, ctx: EditContext): EditPlan {
  plan = sourcePlanForRebuild(plan);
  return reapplyRanges({ ...plan, captions: rebuildCaptions(plan, ctx, plan.segments, plan.style), scenes: rebuildScenes(plan, ctx, plan.segments, plan.style) }, ctx.words);
}

/** Cores de uma imagem de referência (null = voltar às cores do estilo). Mesmas cores = mesmo objeto. */
export function applyReferencePalette(plan: EditPlan, ctx: EditContext, reference: ReferencePalette | null): EditPlan {
  if (JSON.stringify(plan.reference) === JSON.stringify(reference)) return plan;
  const preset = presetById(plan.style.id);
  if (!preset) throw new AppError('ESTILO_DESCONHECIDO', plan.style.id);
  return preserveManualScenes(plan, rebuildAll({ ...plan, reference, style: planStyle(preset, plan.brief, reference) }, ctx));
}

/** Pedido para um trecho (revisão focal). Devolve o plano e o trecho afetado (null = trecho removido). */
export function applyRange(plan: EditPlan, ctx: EditContext, target: RangeTarget, req: RangeRequest): { plan: EditPlan; rangeId: string | null } {
  return applyRangeRequest(plan, ctx.words, target, req, (p) => rebuildAll(p, ctx));
}

/**
 * Troca o estilo (preset): legendas reagrupadas no tamanho do novo estilo e cenas propostas de novo
 * com o ritmo dele. Mesmo estilo = mesmo objeto (não cria entrada no histórico). Estilo desconhecido = M4F-802.
 */
export function applyStyle(plan: EditPlan, ctx: EditContext, styleId: string): EditPlan {
  if (plan.style.id === styleId) return plan;
  plan = sourcePlanForRebuild(plan);
  const preset = presetById(styleId);
  if (!preset) throw new AppError('ESTILO_DESCONHECIDO', styleId);
  // a escolha manual vira o estilo do pedido; os outros ajustes do pedido (calmo, proibições...) continuam valendo
  const brief = plan.brief.preset ? { ...plan.brief, preset: preset.id as CreativeBrief['preset'] } : plan.brief;
  const style = planStyle(preset, brief, plan.reference);
  return preserveManualScenes(plan, reapplyRanges({ ...plan, style, brief, captions: rebuildCaptions(plan, ctx, plan.segments, style), scenes: rebuildScenes(plan, ctx, plan.segments, style, brief) }, ctx.words));
}

/**
 * Aplica um pedido já entendido (regras ou IA): estilo pedido (ou o atual) ajustado pelo pedido,
 * legendas no tamanho do estilo e cenas propostas de novo com proibições e destaques.
 * Gancho: mantém o que a pessoa escolheu antes; se o pedido quer gancho e não há escolha, usa o melhor candidato.
 */
/** Até quantos segundos depois da primeira fala o gancho automático pode começar. */
export const OPENING_HOOK_SEC = 6;

export function applyBrief(plan: EditPlan, ctx: EditContext, raw: CreativeBrief): EditPlan {
  plan = sourcePlanForRebuild(plan);
  // tipo de conteúdo: o do pedido (ou null = "nenhum"); sem menção, continua o escolhido antes (v0.12)
  const niche = raw.niche === undefined ? (plan.brief.niche ?? null) : raw.niche;
  const incoming = withRecipe({ ...raw, niche });
  const presetId = incoming.preset ?? plan.style.id;
  const preset = presetById(presetId);
  if (!preset) throw new AppError('ESTILO_DESCONHECIDO', presetId);
  // estilo de gancho novo ("gancho criativo") escolhe de novo; senão mantém a escolha anterior
  const restyled = !!incoming.hookStyle && incoming.hookStyle !== plan.brief.hookStyle;
  let hook: Hook | null = incoming.hook ?? (restyled ? null : plan.brief.hook);
  if (!hook && incoming.wantsHook) {
    // Sem estilo pedido, o título de abertura sai do que é falado no começo (v0.49): o teste da v0.48
    // abriu com uma pergunta do meio do vídeo, que não batia com a voz dos primeiros segundos.
    const first = ctx.words.find((w) => w.text.trim())?.start ?? 0;
    const pool = incoming.hookStyle && incoming.hookStyle !== 'auto'
      ? findHooks(ctx.words)
      : incoming.production
        ? findHooks(ctx.words, ctx.words.length).filter(c => c.start === first)
        : findHooks(ctx.words, 20).filter(c => c.start <= first + OPENING_HOOK_SEC);
    const best = pickHook(pool, incoming.hookStyle);
    hook = best ? { text: best.text, wordIds: best.wordIds } : null;
  }
  const production = incoming.production ?? plan.brief.production;
  const brief: CreativeBrief = { ...incoming, hook, locked: plan.brief.locked, ...(production ? { production } : {}) };
  const style = planStyle(preset, brief, plan.reference);
  // ritmo dos cortes: só quando o pedido muda o nível (respeita cortes feitos à mão depois)
  let segments = plan.segments;
  const level = incoming.look.cuts;
  if (level && level !== (plan.brief.look.cuts ?? 'normal') && ctx.words.length > 0) {
    const locked = plan.ranges.filter((r) => r.locked).map((r) => ({ start: r.srcStart, end: r.srcEnd }));
    segments = splitAtClips(retimeCuts(plan.segments, ctx.words, ctx.durationSec, level, locked), plan.clips);
  }
  const rebuilt = reapplyRanges({ ...plan, segments, style, brief, captions: rebuildCaptions(plan, ctx, segments, style), scenes: rebuildScenes(plan, ctx, segments, style, brief) }, ctx.words);
  return segments === plan.segments ? preserveManualScenes(plan, rebuilt) : rebuilt;
}

/** Escolhe (ou tira, com null) o gancho de abertura. Mesmo gancho = mesmo objeto. */
export function applyHook(plan: EditPlan, ctx: EditContext, hook: Hook | null): EditPlan {
  const same = (a: Hook | null, b: Hook | null) => (a === null && b === null) || (!!a && !!b && a.wordIds.join('|') === b.wordIds.join('|') && a.text === b.text);
  if (same(plan.brief.hook, hook)) return plan;
  const brief: CreativeBrief = { ...plan.brief, hook, wantsHook: hook === null ? false : plan.brief.wantsHook };
  return reapplyRanges({ ...plan, brief, scenes: rebuildScenes(plan, ctx, plan.segments, plan.style, brief) }, ctx.words);
}

/**
 * Muda início/fim do corte `index`. O corte não pode encostar nos cortes vizinhos
 * (sobra sempre um trecho de MIN_KEEP_SEC entre eles); corte menor que MIN_CUT_SEC some.
 */
export function adjustCut(plan: EditPlan, ctx: EditContext, index: number, range: TimeRange): EditPlan {
  const cuts = listCuts(plan.segments, ctx.durationSec);
  if (!cuts[index]) return plan;
  // refazer os pedaços a partir dos cortes desfaria a ordem escolhida na linha do tempo Edição
  if (!isSourceOrdered(plan.segments)) throw new AppError('ORDEM_PROPRIA', 'ajustar a ponta de um corte');
  const prev = cuts[index - 1];
  const next = cuts[index + 1];
  const lower = prev ? prev.end + MIN_KEEP_SEC : 0;
  const upper = next ? next.start - MIN_KEEP_SEC : ctx.durationSec;
  const clamp = (x: number) => ms(Math.min(upper, Math.max(lower, x)));
  const start = clamp(Math.min(range.start, range.end));
  const end = clamp(Math.max(range.start, range.end));
  const others = cuts.filter((_, i) => i !== index);
  const updated = end - start >= MIN_CUT_SEC ? [...others, { start, end }] : others;
  return withSegments(plan, ctx, segmentsFromCuts(updated, ctx.durationSec));
}

/** Devolve ao vídeo o trecho cortado `index`. */
export function restoreCut(plan: EditPlan, ctx: EditContext, index: number): EditPlan {
  const cuts = listCuts(plan.segments, ctx.durationSec);
  const cut = cuts[index];
  if (!cut) return plan;
  if (!isSourceOrdered(plan.segments)) {
    // ordem própria (v0.17): o trecho volta logo depois do pedaço que termina onde ele começa
    // (ou antes do que começa onde ele termina); sem vizinho, vai para o fim. A ordem escolhida fica.
    const piece = { srcStart: ms(cut.start), srcEnd: ms(cut.end) };
    const after = plan.segments.findIndex((s) => Math.abs(s.srcEnd - cut.start) < EPS);
    const before = plan.segments.findIndex((s) => Math.abs(s.srcStart - cut.end) < EPS);
    const at = after >= 0 ? after + 1 : before >= 0 ? before : plan.segments.length;
    return withSegments(plan, ctx, [...plan.segments.slice(0, at), piece, ...plan.segments.slice(at)]);
  }
  return withSegments(
    plan,
    ctx,
    segmentsFromCuts(
      cuts.filter((_, i) => i !== index),
      ctx.durationSec,
    ),
  );
}

/** Corrige o texto de uma legenda. Vazio é M4F-501; acima de 120 caracteres, M4F-502. */
export function editCaptionText(plan: EditPlan, captionId: string, text: string): EditPlan {
  return editCaptionTexts(plan, new Map([[captionId, text]]));
}

/** Valida o lote inteiro antes de atualizar a faixa ativa em uma única edição. */
export function editCaptionTexts(plan: EditPlan, changes: ReadonlyMap<string, string>): EditPlan {
  const edits = new Map<string, string>();
  for (const caption of plan.captions) {
    const text = changes.get(caption.id);
    if (text === undefined) continue;
    const clean = text.replace(/\s+/g, ' ').trim();
    if (!clean) throw new AppError('LEGENDA_VAZIA');
    if (clean.length > MAX_CAPTION_CHARS) throw new AppError('LEGENDA_LONGA', `${clean.length} caracteres`);
    if (clean === caption.text) continue;
    assertCaptionEditable(plan, caption.id);
    edits.set(caption.id, clean);
  }
  if (!edits.size) return plan;
  const manual = plan.subtitleTranslation?.active === 'translated' ? { manuallyEdited: true } : {};
  const update = (captions: Caption[]) => captions.map((c) => {
    const text = edits.get(c.id);
    return text ? { ...c, text, ...manual } : c;
  });
  const translation = plan.subtitleTranslation;
  const keys = sceneKeys(plan);
  let hook = plan.brief.hook;
  const corrections = plan.captions.flatMap(c => {
    const replacement = edits.get(c.id);
    const terms = replacement && correctionTerms(c.text, replacement);
    return terms && terms.to ? [{ c, ...terms }] : [];
  });
  const scenes = translation?.active === 'translated' ? plan.scenes : plan.scenes.map((scene, i) => {
    if (scene.kind !== 'kinetic-title' && scene.kind !== 'highlight-word') return scene;
    const manual = plan.edits.scenes[keys[i]!];
    if (manual && !sceneEditIsEmpty(manual)) return scene;
    if (scene.kind === 'kinetic-title' && plan.brief.look.title) return scene;
    let text = scene.text;
    for (const { c, from, to } of corrections) {
      const linked = scene.kind === 'kinetic-title' && scene.text === plan.brief.hook?.text && c.wordIds.some(id => plan.brief.hook?.wordIds.includes(id));
      if (!linked && (scene.end <= c.start || scene.start >= c.end)) continue;
      const hit = findCaptions([{ ...c, text }], from, to, true)[0];
      if (hit && hit.after.length <= (scene.kind === 'highlight-word' ? 30 : 60)) text = hit.after;
    }
    if (text === scene.text) return scene;
    if (scene.kind === 'kinetic-title' && hook?.text === scene.text) hook = { ...hook, text };
    return { ...scene, text };
  });
  return {
    ...plan, scenes, brief: hook === plan.brief.hook ? plan.brief : { ...plan.brief, hook },
    captions: update(plan.captions),
    ...(translation ? { subtitleTranslation: {
      ...translation,
      [translation.active === 'original' ? 'original' : 'translated']: update(translation.active === 'original' ? translation.original : translation.translated),
    } } : {}),
  };
}
