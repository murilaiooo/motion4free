import { AppError } from '../core/errors';
import { editPlanSchema } from '../core/schema';
import type { EditPlan } from '../core/types';
import { clipLayout } from '../engine/clips';
import { outputDuration } from '../engine/timeline';

export interface ExportPreflight {
  durationSec: number;
  frames: number;
  sourceIds: string[];
  warnings: string[];
}

/** Folga de arredondamento (até meio passo de 0,1 s do editor): um trecho que passa do fim do arquivo por menos que isto é aparado. */
export const SOURCE_EDGE_TOLERANCE_SEC = 0.05;

/**
 * Prende cada trecho dentro do arquivo de onde ele vem. Planos antigos e trechos arredondados ao
 * milésimo podiam terminar 0,3 ms depois do fim do vídeo (ex.: 23,967 com o vídeo em 23,9667) e o
 * export recusava o plano com M4F-405 mesmo com o arquivo presente. Só apara quando o excesso é
 * menor que SOURCE_EDGE_TOLERANCE_SEC; um trecho realmente fora de qualquer arquivo continua inválido.
 */
export function fitSegmentsToSources(plan: EditPlan): EditPlan {
  const spans = clipLayout(plan.clips);
  let changed = false;
  const segments = plan.segments.map((segment) => {
    const span = spans.find((s) => segment.srcStart >= s.start - SOURCE_EDGE_TOLERANCE_SEC && segment.srcEnd <= s.end + SOURCE_EDGE_TOLERANCE_SEC && segment.srcStart < s.end);
    if (!span) return segment;
    const srcStart = Math.max(segment.srcStart, span.start);
    const srcEnd = Math.min(segment.srcEnd, span.end);
    if (srcStart === segment.srcStart && srcEnd === segment.srcEnd) return segment;
    changed = true;
    return { ...segment, srcStart, srcEnd };
  }).filter((segment) => segment.srcEnd > segment.srcStart);
  return changed ? { ...plan, segments } : plan;
}

export function buildExportPreflight(rawPlan: EditPlan, availableSources: ReadonlySet<string>, hasAudio: boolean): ExportPreflight {
  const plan = fitSegmentsToSources(rawPlan);
  const parsed = editPlanSchema.safeParse(plan);
  if (!parsed.success) throw new AppError('EXPORTACAO_PLANO', parsed.error.issues.map(issue => issue.path.join('.')).slice(0, 3).join(', '));
  const sourceIds = new Set<string>();
  const sources = clipLayout(plan.clips);
  for (const segment of plan.segments) {
    const source = sources.find(span => segment.srcStart >= span.start - 0.000001 && segment.srcEnd <= span.end + 0.000001);
    if (!source || !availableSources.has(source.id)) {
      throw new AppError('EXPORTACAO_FONTES', source?.id || 'trecho sem fonte válida');
    }
    sourceIds.add(source.id);
  }
  const durationSec = outputDuration(plan.segments);
  return { durationSec, frames: Math.ceil(durationSec * plan.output.fps), sourceIds: [...sourceIds], warnings: hasAudio ? [] : ['O arquivo será exportado sem áudio.'] };
}
