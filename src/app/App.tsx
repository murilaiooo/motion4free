import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { FAKE_CHUNKS, FAKE_DEMO_CHUNKS, FAKE_CLIP_CHUNKS, FakeTranscriber, WhisperTranscriber } from '../asr/transcriber';
import { waveformPeaks } from '../analysis/waveform';
import { ASR_CANDIDATES, requestLadder } from '../core/asr-models';
import { MB, formatBytes } from '../core/bytes';
import { AppError, describeError, toAppError } from '../core/errors';
import { IMPORT_LIMITS, checkImportBatch, formatClock, type ImportCheck, type ImportItem } from '../core/import-limits';
import { ImportLimitWarning } from './ImportLimitWarning';
import { makeProject, referencedClips, restoreHistory, sameVideo, type SavedProject } from '../core/project';
import { exportProjectBackup, restoreProjectBackup } from '../core/project-archive';
import {
  PROJECTS_DIR,
  THUMB,
  deleteProject,
  duplicateProject,
  getCurrent,
  listProjects,
  loadMusic,
  loadProject,
  migrateLegacy,
  nameFromFile,
  newProjectId,
  readMeta,
  renameProject,
  saveMusic,
  saveProjectData,
  saveThumb,
  saveVideo,
  setCurrent,
  type ProjectSummary,
} from '../core/project-library';
// já carregado na primeira tela (lista de projetos); import dinâmico aqui não separava nada (#156)
import * as projectLibrary from '../core/project-library';
import { dirSize } from '../core/storage-fs';
import { cachedRepos, spaceCheck } from '../core/storage-report';
import type { Progress } from '../core/progress';
import type { EditPlan } from '../core/types';
import { createHistory, type History } from '../engine/history';
import { commitEdit } from '../editorial/commands';
import { placeWords, placeRanges, unplaceWords, unplaceRanges, totalDuration } from '../engine/clips';
import type { PlanVersion } from '../core/versions';
import type { OpenedMedia } from '../media/input';
import type { DecodedAudio } from '../media/audio';
import { APP_VERSION, VERSION_LABEL } from '../version';
import { DeleteProjectDialog, type DeleteTarget } from './DeleteProjectDialog';
import type { Session } from './Editor';
// O editor (linha do tempo, painéis, prévia) só carrega quando um vídeo abre: a primeira tela fica mais leve (#156).
const Editor = lazy(() => import('./Editor').then((m) => ({ default: m.Editor })));
const Evaluate = lazy(() => import('./Evaluate').then((m) => ({ default: m.Evaluate })));
import { ErrorBox } from './ErrorBox';
import { Gallery } from './Gallery';
import { setUserBackdropFile } from './thumb-backdrop';
import { Dialog } from './Dialog';
import { Landing, Processing, type LandingMode } from './Landing';
import type { ClipWork } from './ClipMaker';
import { releaseWork } from './clip-work';
const ClipMaker = lazy(() => import('./ClipMaker').then((m) => ({ default: m.ClipMaker })));
import type { PreparedClip } from './clip-pipeline';
import { ProjectMenu } from './ProjectMenu';
import { ProgressPanel } from './ProgressPanel';
import { ProjectsList } from './Projects';
import { SettingsHost } from './settings/SettingsScreen';
import { OutboundConsent } from './settings/OutboundConsent';
import { openSettings } from './settings/route';
import { forgetAllKeys } from '../ai/credentials/keys';
import { resetAiSettings, setActiveAiProject } from './AiOptions';
import { RoutedTranscriber } from '../asr/remote';
import { resetAsrRoute } from '../asr/route';
import { Logo, type SaveState } from './TopBar';
import { useAsrPrecision } from './asr-precision';
import { AsrPrecisionSummary } from './AsrPrecisionOption';
import { projectFs, storage, storageAvailable } from './project-store';
import type { CreativeSetup } from '../core/production';
import { produceFirstDraft } from '../editorial/production';
import { CreativeSetupScreen } from './production/CreativeSetup';
import { hasCompletedSetup, markSetupCompleted, readSetup, saveSetup } from './production/preferences';

const fs = projectFs;

type Status = { kind: 'idle' } | { kind: 'working'; progress: Progress } | { kind: 'ready' } | { kind: 'error'; error: AppError };
type CopyState = 'pending' | 'done' | 'failed';

const PEAK_COLUMNS = 1200;
/** Lista vazia única: projeto novo começa com "versões salvas" === "versões" (comparação por identidade). */
const noVersions: PlanVersion[] = [];

function peaksOf(audio: Session['audio']): Float32Array | null {
  return audio ? waveformPeaks(audio.channels[0]!, PEAK_COLUMNS, true) : null;
}

const GALLERY = typeof location !== 'undefined' && new URLSearchParams(location.search).has('galeria');
/** `?avaliar`: página de desenvolvimento que mede o acerto da legenda num vídeo real (docs/ai/avaliar-legenda.md). */
const EVALUATE = typeof location !== 'undefined' && new URLSearchParams(location.search).has('avaliar');

export function App() {
  if (GALLERY) {
    return (
      <div className="gallery-page">
        <header className="land-nav">
          <a className="brand" href="./" aria-label="Motion4Free">
            <Logo />
            <span className="brand-name">Motion4Free</span>
          </a>
          <nav className="land-links">
            <a href="./">Voltar ao editor</a>
          </nav>
        </header>
        <main className="gallery-main">
          <h1>Modelos, cena por cena</h1>
          <Gallery />
        </main>
        <footer className="land-foot">
          <span data-testid="version">Motion4Free {VERSION_LABEL}</span>
        </footer>
      </div>
    );
  }
  if (EVALUATE) return <Suspense fallback={<p className="hint" role="status">Abrindo…</p>}><Evaluate /></Suspense>;
  return <><EditorApp /><OutboundConsent /></>;
}

/**
 * Abertura do app: migra o projeto único da v0.10 (uma vez) e diz qual projeto estava aberto.
 * Fica fora do componente para não rodar duas vezes (React StrictMode monta efeitos duas vezes).
 */
let startup: Promise<{ current: string | null; problem: AppError | null }> | null = null;
function startOnce() {
  startup ??= (async () => {
    if (!fs) return { current: null, problem: new AppError('PROJETOS_INDISPONIVEIS', 'navigator.storage.getDirectory ausente') };
    const mig = await migrateLegacy(fs, newProjectId(Date.now()), new Date().toISOString()).catch((err) => ({ kind: 'failed' as const, detail: describeError(err) }));
    const current = await getCurrent(fs).catch(() => null);
    return { current, problem: mig.kind === 'failed' ? new AppError('MIGRACAO_FALHOU', mig.detail) : null };
  })();
  return startup;
}

function EditorApp() {
  const transcriber = useMemo(
    () => new RoutedTranscriber(
      import.meta.env.VITE_FAKE_ASR === '1'
        ? new FakeTranscriber(
            new URLSearchParams(location.search).get('asr') === 'vazio' ? [] : new URLSearchParams(location.search).get('asr') === 'demo' ? FAKE_DEMO_CHUNKS : new URLSearchParams(location.search).get('asr') === 'clips' ? FAKE_CLIP_CHUNKS : FAKE_CHUNKS,
            new URLSearchParams(location.search).get('asr') === 'falha',
            new URLSearchParams(location.search).get('asr') === 'reserva',
            new URLSearchParams(location.search).get('asr') === 'clips' ? 'Transcrição sintética (teste local)' : null,
          )
        : new WhisperTranscriber()),
    [],
  );
  const precision = useAsrPrecision();
  const [asrModel, setAsrModel] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [session, setSession] = useState<Session | null>(null);
  const [history, setHistory] = useState<History<EditPlan> | null>(null);
  const [pending, setPending] = useState<{ id: string; project: SavedProject } | null>(null); // projeto salvo esperando o vídeo
  const [notices, setNotices] = useState<AppError[]>([]);
  const [savedFor, setSavedFor] = useState<History<EditPlan> | null>(null);
  const [versions, setVersions] = useState<PlanVersion[]>([]);
  const [versionsSaved, setVersionsSaved] = useState<PlanVersion[]>([]);
  const [copy, setCopy] = useState<CopyState>('pending');
  const [copyProgress, setCopyProgress] = useState<Progress | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  // v0.11: vários projetos
  const [projectId, setProjectId] = useState<string | null>(null);
  useEffect(() => { setActiveAiProject(projectId); }, [projectId]);
  const [projectName, setProjectName] = useState('');
  const [listing, setListing] = useState(!!fs);
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [archiveBusy, setArchiveBusy] = useState(false);
  const [focusProjects, setFocusProjects] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [spaceWarn, setSpaceWarn] = useState<{ files: File[]; error: AppError } | null>(null);
  /** lote que passa dos limites do editor (#154): mostrado antes de transcrever ou baixar o modelo */
  const [importWarn, setImportWarn] = useState<{ files: File[]; check: ImportCheck; mode: 'new' | 'add' } | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  // v0.22: dois modos na primeira tela e o criador de clipes (ADR-0023)
  const [mode, setModeState] = useState<LandingMode>(() => (typeof location !== 'undefined' && location.hash === '#clipes' ? 'clipes' : 'editar'));
  const [clipWork, setClipWork] = useState<ClipWork | null>(null);
  const [clipView, setClipView] = useState(false);
  const [longWork, setLongWork] = useState(false);
  const [creativeSetup, setCreativeSetup] = useState(readSetup);
  // v0.32: os vídeos vêm primeiro; as perguntas aparecem enquanto eles são preparados
  const [creativePhase, setCreativePhase] = useState<'home' | 'setup'>('home');
  const [setupDone, setSetupDone] = useState(false);
  const [setupReturning, setSetupReturning] = useState(false);
  /** v0.49: a preparação continua quando a pessoa volta ao início no meio das perguntas */
  const [prepAway, setPrepAway] = useState(false);
  /** arquivos e escolha de legenda da preparação em andamento (para recomeçar com outra precisão) */
  const prepInput = useRef<{ files: File[]; request: string } | null>(null);
  const [prepared, setPrepared] = useState<{ a: Awaited<ReturnType<typeof import('./pipeline').analyze>>; primary: File } | null>(null);
  const [prepLabel, setPrepLabel] = useState('');
  /** cada escolha de vídeos ganha um número; resultados de uma preparação abandonada são ignorados */
  const prepGen = useRef(0);
  /** uma preparação por vez: o transcritor é um só */
  const preparing = useRef<Promise<unknown>>(Promise.resolve());
  const [firstDraft, setFirstDraft] = useState(false);
  // música de fundo (v0.26): fica fora da sessão para sobreviver a trocar/adicionar clipes
  const [music, setMusic] = useState<DecodedAudio | null>(null);
  const [musicLoading, setMusicLoading] = useState(false);
  const musicFor = useRef<string | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [blockedExit, setBlockedExit] = useState<'close' | File[] | null>(null);
  const dirty = !!session && !!history && (history !== savedFor || versions !== versionsSaved);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = true;
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  /** A análise e a inclusão de clipes são uma operação única; duas chamadas não podem usar o mesmo histórico inicial. */
  const addingClips = useRef(false);
  /** gravações no OPFS em fila: salvar, copiar vídeo, renomear e apagar nunca se atropelam */
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  function enqueue<T>(fn: () => Promise<T>): Promise<T> {
    const run = queue.current.then(fn, fn);
    queue.current = run.catch(() => undefined);
    return run;
  }

  const step = (progress: Progress) => setStatus({ kind: 'working', progress });
  const fail = (err: unknown) => setStatus({ kind: 'error', error: toAppError(err) });
  const notify = (e: AppError) => setNotices((list) => (list.some((n) => n.code === e.code) ? list : [...list, e]));

  function updateSetup(setup: CreativeSetup) {
    setCreativeSetup(setup);
    if (!saveSetup(setup)) notify(new AppError('PREFERENCIAS_FALHOU'));
  }

  async function refreshProjects() {
    if (!fs) return;
    try {
      setProjects(await enqueue(() => listProjects(fs)));
    } catch (err) {
      notify(new AppError('LISTA_FALHOU', describeError(err)));
    }
  }

  // Ao abrir o app: migra o projeto da v0.10, mostra a lista e continua o projeto aberto por último.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { current, problem } = await startOnce();
      if (cancelled) return;
      if (problem) notify(problem);
      await refreshProjects();
      if (!cancelled) setListing(false);
      if (current && !cancelled) await openProject(current);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  function resetSession() {
    setSaveFailed(false);
    setBlockedExit(null);
    musicFor.current = null;
    setMusic(null);
    setMusicLoading(false);
    setCreativePhase('home');
    setFirstDraft(false);
    setPending(null);
    setSession(null);
    setHistory(null);
    setSavedFor(null);
    setCopy('pending');
    setVersions([]);
    setVersionsSaved([]);
    setAsrModel(null);
    setNotices([]);
    setSpaceWarn(null);
    setProjectId(null);
    setProjectName('');
    setStatus({ kind: 'idle' });
  }

  async function openProject(id: string) {
    if (!fs) return;
    setFirstDraft(false);
    setCreativePhase('home');
    setFlash(null);
    setStatus({ kind: 'idle' });
    const loaded = await enqueue(() => loadProject(fs, id)).catch((err) => ({ kind: 'corrupt' as const, detail: describeError(err) }));
    if (loaded.kind === 'none') {
      // a pasta existe mas a primeira gravação das edições não aconteceu (aba fechada no meio da importação)
      notify(new AppError('IMPORTACAO_INTERROMPIDA', id));
      await enqueue(() => setCurrent(fs, null)).catch(() => undefined);
      await refreshProjects();
      return;
    }
    if (loaded.kind === 'corrupt') {
      notify(new AppError('PROJETO_CORROMPIDO', loaded.detail));
      await enqueue(() => setCurrent(fs, null)).catch(() => undefined);
      return;
    }
    const meta = await readMeta(fs, id).catch(() => null);
    setProjectId(id);
    void restoreMusic(id, loaded.project);
    setProjectName(meta?.name ?? nameFromFile(loaded.project.video.name));
    await enqueue(() => setCurrent(fs, id)).catch(() => undefined);
    const savedClips = referencedClips(loaded.project);
    const usesClipStorage = savedClips.length > 1 || (savedClips.length === 1 && savedClips[0]!.id !== 'c1');
    if (!loaded.video) {
      if (usesClipStorage) {
        try {
          const { loadProjectVideos } = projectLibrary;
          const clipMap = await enqueue(() => loadProjectVideos(fs, id, loaded.project));
          if (clipMap) {
            await resumeMulti(id, loaded.project, clipMap, true);
            return;
          }
        } catch (err) {
          fail(err);
          return;
        }
      }
      setPending({ id, project: loaded.project });
      return;
    }
    try {
      await resume(id, loaded.project, loaded.video, true);
    } catch (err) {
      fail(err);
    }
  }

  /** Música de fundo salva no projeto (music.bin), lida em paralelo com os vídeos. */
  async function restoreMusic(id: string, project: SavedProject) {
    musicFor.current = id;
    setMusic(null);
    if (!fs) return;
    const h = restoreHistory(project);
    const wanted = [h.present, ...h.past, ...h.future, ...project.versions.map((v) => v.plan)].some((p) => p.music);
    if (!wanted) return;
    setMusicLoading(true);
    try {
      const blob = await enqueue(() => loadMusic(fs, id));
      if (musicFor.current !== id) return;
      if (!blob) {
        if (h.present.music) notify(new AppError('MUSICA_SUMIU', h.present.music.name));
        return;
      }
      const { decodeMusic } = await import('../media/music');
      const audio = await decodeMusic(blob);
      if (musicFor.current === id) setMusic(audio);
    } catch (err) {
      if (musicFor.current === id) notify(toAppError(err, 'MUSICA_SUMIU'));
    } finally {
      if (musicFor.current === id) setMusicLoading(false);
    }
  }

  /** Música escolhida na aba Áudio: lê aqui no aparelho e guarda no projeto. */
  async function pickMusic(file: File) {
    const { decodeMusic } = await import('../media/music');
    const audio = await decodeMusic(file);
    musicFor.current = projectId;
    setMusic(audio);
    setMusicLoading(false);
    if (fs && projectId) {
      const id = projectId;
      await enqueue(() => saveMusic(fs, id, file)).catch((err) => notify(new AppError('MUSICA_NAO_SALVA', describeError(err))));
    }
  }

  async function resumeMulti(id: string, project: SavedProject, clipMap: Map<string, Blob>, copyExists: boolean): Promise<import('../media/multi').OpenedClip[]> {
    setUserBackdropFile(clipMap.values().next().value ?? null);
    step({ label: 'Abrindo o projeto salvo', phase: 'abrir-projeto', fraction: 0 });
    setAsrModel(null);
    const { openMedia } = await import('../media/input');
    const { decodeAudio } = await import('../media/audio');
    const { combineAudios } = await import('../media/multi');
    const h = restoreHistory(project);
    const clips: import('../media/multi').OpenedClip[] = [];
    const allRefs = referencedClips(project);
    const clipSources = new Map<string, import('../media/sources').ClipSource>();
    const audiosByClip: Record<string, import('../media/audio').DecodedAudio | null> = {};
    const audioWarnings: AppError[] = [];
    for (const [index, c] of allRefs.entries()) {
      const blob = clipMap.get(c.id);
      if (!blob) throw new AppError('CLIPES_AUSENTES', c.id);
      const which = `clipe ${index + 1} de ${allRefs.length}`;
      step({ label: 'Abrindo o projeto salvo', phase: 'abrir-projeto', fraction: index / allRefs.length, detail: `${which} · ${c.name}` });
      const media = await openMedia(blob);
      const audio = media.audio
        ? await decodeAudio(media.audio, media.durationSec, (f) => step({ label: 'Lendo o áudio dos clipes', phase: 'abrir-projeto', fraction: (index + f) / allRefs.length, detail: which })).catch((err): null => {
            audioWarnings.push(new AppError('AUDIO_FALHOU', `${c.name}: ${describeError(err)}`));
            return null;
          })
        : null;
      audiosByClip[c.id] = audio;
      clips.push({ id: c.id, file: blob, name: c.name, media, durationSec: media.durationSec, words: [], silences: [], audio });
      clipSources.set(c.id, { id: c.id, video: media.video, width: media.width, height: media.height });
    }
    const oldWords = unplaceWords(h.present.clips, project.words);
    const oldSilences = unplaceRanges(h.present.clips, project.silences);
    const clipWords = Object.fromEntries(allRefs.map(c => [c.id, project.clipAnnotations?.[c.id]?.words ?? oldWords[c.id] ?? []]));
    const clipSilences = Object.fromEntries(allRefs.map(c => [c.id, project.clipAnnotations?.[c.id]?.silences ?? oldSilences[c.id] ?? []]));
    // O áudio deve ser reconstituído para o preview e o MP4, não apenas os quadros (com o mesmo volume por clipe da importação).
    const combinedAudio = combineAudios(h.present.clips, audiosByClip, clipSilences);
    const totalDur = totalDuration(h.present.clips);
    setFileName(project.video.name);
    setSession({
      file: clipMap.get(h.present.clips[0]!.id)!,
      fileName: project.video.name,
      media: clips.find(c => c.id === h.present.clips[0]!.id)!.media,
      audio: combinedAudio,
      ctx: { durationSec: totalDur, words: placeWords(h.present.clips, clipWords) },
      silences: placeRanges(h.present.clips, clipSilences),
      warnings: [...project.warnings.map((w) => new AppError(w.key, w.detail)), ...audioWarnings],
      peaks: peaksOf(combinedAudio),
      clipSources,
      sourceMaps: project.sourceMaps,
      faceTracks: project.faceTracks,
      clipWords,
      clipSilences,
      clipAudios: new Map(Object.entries(audiosByClip).filter((item): item is [string, import('../media/audio').DecodedAudio] => item[1] !== null)),
      originalVideo: project.video,
      openedClips: clips,
    } as any);
    setHistory(h);
    setSavedFor(h);
    setVersions(project.versions);
    setVersionsSaved(project.versions);
    setPending(null);
    setStatus({ kind: 'ready' });
    if (copyExists) setCopy('done');
    return clips;
  }

  async function resume(id: string, project: SavedProject, file: Blob, copyExists: boolean) {
    setUserBackdropFile(file);
    setFileName(project.video.name);
    step({ label: 'Abrindo o projeto salvo', phase: 'abrir', fraction: null });
    setAsrModel(null);
    const { openWithAudio } = await import('./pipeline');
    const { media, audio } = await openWithAudio(file, step);
    if (!sameVideo(project.video, { size: file.size, durationSec: media.durationSec })) {
      throw new AppError('VIDEO_DIFERENTE', `salvo: ${project.video.name}, ${project.video.size} bytes, ${project.video.durationSec.toFixed(2)} s; escolhido: ${file.size} bytes, ${media.durationSec.toFixed(2)} s`);
    }
    const h = restoreHistory(project);
    setSession({
      file,
      fileName: project.video.name,
      media,
      audio,
      ctx: { durationSec: media.durationSec, words: project.words },
      silences: project.silences,
      sourceMaps: project.sourceMaps,
      faceTracks: project.faceTracks,
      warnings: project.warnings.map((w) => new AppError(w.key, w.detail)),
      peaks: peaksOf(audio),
    });
    setHistory(h);
    setSavedFor(h);
    setVersions(project.versions);
    setVersionsSaved(project.versions);
    setPending(null);
    setStatus({ kind: 'ready' });
    if (copyExists) setCopy('done');
    else storeCopy(id, file);
    // projeto migrado da v0.10 ainda sem miniatura
    if (fs && !(await fs.readFile([...PROJECTS_DIR, id, THUMB]).catch(() => null))) storeThumb(id, media, h.present);
  }

  /** Grava todos os clipes em uma fila e mostra falhas, inclusive nos clipes 2..N. */
  function storeMultiCopies(id: string, clips: import('../media/multi').OpenedClip[]) {
    if (!fs) return;
    setCopy('pending');
    const total = clips.reduce((sum, c) => sum + c.file.size, 0);
    void enqueue(async () => {
      const { saveClipVideo } = projectLibrary;
      let before = 0;
      for (const [i, clip] of clips.entries()) {
        const onBytes = (written: number) => showCopy(before + written, total, `clipe ${i + 1} de ${clips.length}`);
        // c1 fica em video.bin para poupar espaço e manter projetos anteriores compatíveis.
        if (clip.id === 'c1') await saveVideo(fs, id, clip.file, onBytes);
        else await saveClipVideo(fs, id, clip.id, clip.file, onBytes);
        before += clip.file.size;
      }
    }).then(() => setCopy('done')).catch((err) => {
      setCopy('failed');
      notify(new AppError('SALVAR_FALHOU', `Não foi possível guardar todos os clipes: ${describeError(err)}`));
    }).finally(() => setCopyProgress(null));
  }

  /** Progresso da cópia do vídeo para o navegador (vídeo grande leva vários segundos). */
  function showCopy(written: number, total: number, detail?: string) {
    setCopyProgress({ label: 'Guardando uma cópia do vídeo neste navegador', phase: 'copia', fraction: total > 0 ? written / total : null, bytes: { loaded: written, total }, ...(detail ? { detail } : {}) });
  }

  function storeCopy(id: string, file: Blob) {
    if (!fs) return;
    setCopy('pending');
    enqueue(() => saveVideo(fs, id, file, (written, total) => showCopy(written, total)))
      .finally(() => setCopyProgress(null))
      .then(() => setCopy('done'))
      .catch((err) => {
        // sem a cópia o projeto continua salvo; ao reabrir o app pede o vídeo de novo (M4F-604)
        console.warn('Cópia do vídeo não foi salva', err);
        setCopy('failed');
        notify(new AppError('SALVAR_FALHOU', `Cópia do vídeo original: ${describeError(err)}`));
      });
  }

  function storeThumb(id: string, media: OpenedMedia, plan: EditPlan): Promise<void> {
    if (!fs) return Promise.resolve();
    return import('../media/thumbnail')
      .then(({ makeThumbnail }) => makeThumbnail(media, plan))
      .then((b) => (b ? enqueue(() => saveThumb(fs, id, b)) : undefined))
      .catch((err) => console.warn('Miniatura do projeto não foi salva', err));
  }

  /** Cabe o vídeo (e o modelo de legenda, se ainda não foi baixado)? Senão, aviso M4F-606 antes de começar. */
  async function checkSpace(files: File[]): Promise<AppError | null> {
    const est = (await storage.quota?.estimate().catch(() => null)) ?? null;
    if (!est) return null;
    const cand = ASR_CANDIDATES[requestLadder(precision.request, precision.capability)[0]!];
    const cached = await cachedRepos(storage.caches).catch(() => new Set<string>());
    const model = cached.has(cand.repo) ? 0 : cand.downloadMB * MB;
    const fileBytes = files.reduce((sum, file) => sum + file.size, 0);
    const check = spaceCheck(est, fileBytes + model);
    if (check.ok) return null;
    return new AppError(
      'ESPACO_INSUFICIENTE',
      `livre para o app: ${formatBytes(check.free ?? 0)}; precisa de cerca de ${formatBytes(check.needed)} (cópia dos vídeos ${formatBytes(fileBytes)}${model ? ` + modelo de legenda ${cand.label} ${formatBytes(model)}` : ''})`,
    );
  }

  /** Lê só a duração de cada arquivo (rápido, sem decodificar), para conferir os limites antes de transcrever. */
  async function readDurations(files: File[]): Promise<ImportItem[]> {
    const { openMedia } = await import('../media/input');
    const out: ImportItem[] = [];
    for (const file of files) {
      try {
        const media = await openMedia(file, { maxSec: Number.POSITIVE_INFINITY });
        out.push({ name: file.name, durationSec: media.durationSec });
        try { media.input.dispose(); } catch { /* nada a liberar */ }
      } catch {
        out.push({ name: file.name, durationSec: null }); // o preparo mostra o erro específico deste arquivo
      }
    }
    return out;
  }

  /** Confere 30 vídeos / 3 min cada / 10 min somados. Arquivo ilegível não bloqueia aqui: o preparo diz o motivo exato. */
  async function importProblems(files: File[], existing?: { count: number; durationSec: number }): Promise<ImportCheck | null> {
    const check = checkImportBatch(await readDurations(files), existing);
    return check.problems.some((p) => p.kind !== 'unreadable') ? check : null;
  }

  async function onFile(f: File | File[], force = false, limitsChecked = false, discard = false) {
    const files = Array.isArray(f) ? f : [f];
    const active = prepInput.current?.files;
    if (prepAway && !force && active && files.length === active.length && files.every((file, i) => {
      const other = active[i]!;
      return file.name === other.name && file.size === other.size && file.lastModified === other.lastModified;
    })) {
      setPrepAway(false);
      setCreativePhase('setup');
      return;
    }
    setStatus({ kind: 'idle' });
    setFlash(null);
    if (!files.length) return;
    setImportWarn(null);
    const primary = files[0]!;

    if (pending) {
      const savedClips = referencedClips(pending.project);
      const relinkClips = savedClips.length > 1 || (savedClips.length === 1 && savedClips[0]!.id !== 'c1');
      setFileName(primary.name);
      try {
        if (relinkClips) {
          const { openMedia } = await import('../media/input');
          const { matchOriginalClips } = await import('../core/clip-relink');
          const candidates = await Promise.all(files.map(async (file) => {
            const media = await openMedia(file);
            return { name: file.name, durationSec: media.durationSec, size: file.size };
          }));
          const assignments = matchOriginalClips(savedClips, candidates, pending.project.video);
          if (!assignments) {
            throw new AppError('CLIPES_AUSENTES', 'Selecione novamente todos os clipes originais. Os nomes e durações precisam corresponder ao projeto salvo.');
          }
          const map = new Map<string, Blob>(savedClips.map((c): [string, Blob] => [c.id, files[assignments.get(c.id)!]!]));
          const reopened = await resumeMulti(pending.id, pending.project, map, false);
          storeMultiCopies(pending.id, reopened);
        } else {
          await resume(pending.id, pending.project, primary, false);
        }
      } catch (err) {
        fail(err);
      }
      return;
    }
    if (!limitsChecked) {
      const over = await importProblems(files);
      if (over) {
        setImportWarn({ files, check: over, mode: 'new' });
        return;
      }
    }
    if (!force) {
      const warn = await checkSpace(files);
      if (warn) {
        setSpaceWarn({ files, error: warn });
        return;
      }
    }
    setSpaceWarn(null);
    // trocar de vídeo no editor: o projeto atual fica salvo (com a miniatura atualizada)
    if (session && history && projectId) {
      if (!discard && !(await saveNow())) return setBlockedExit(files);
      if (!discard) void storeThumb(projectId, session.media, history.present);
    }
    setUserBackdropFile(primary);
    setFileName(primary.name);
    musicFor.current = null;
    setMusic(null);
    setSession(null);
    setAsrModel(null);
    setHistory(null);
    setNotices([]);
    setProjectId(null);
    const gen = ++prepGen.current;
    const startedAt = Date.now();
    const step = (progress: Progress) => { if (gen === prepGen.current) setStatus({ kind: 'working', progress: { ...progress, startedAt } }); };
    setPrepared(null);
    setSetupDone(false);
    setSetupReturning(hasCompletedSetup());
    setPrepLabel(files.length > 1 ? `${files.length} vídeos` : primary.name);
    void readDurations(files).then((items) => {
      if (gen !== prepGen.current || files.length < 2) return;
      const total = items.reduce((sum, it) => sum + (it.durationSec ?? 0), 0);
      setPrepLabel(`${files.length} vídeos · ${formatClock(total)} de ${formatClock(IMPORT_LIMITS.maxTotalSec)} usados`);
    });
    setCreativePhase('setup');
    setPrepAway(false);
    prepInput.current = { files, request: JSON.stringify(precision.request) };
    const previous = preparing.current;
    let release!: () => void;
    preparing.current = new Promise<void>((resolve) => { release = resolve; });
    try {
      await previous;
      if (gen !== prepGen.current) return;
      step({ label: 'Abrindo os vídeos', phase: 'abrir', fraction: null });
      let a: Awaited<ReturnType<typeof import('./pipeline').analyze>>;
      if (files.length === 1) {
        const { analyze } = await import('./pipeline');
        a = await analyze(primary, transcriber, step, { asrMode: precision.request });
      } else {
        const { openClips, buildClipRefs, assembledWords, assembledSilences } = await import('../media/multi');
        const { autoEdit } = await import('../editorial/auto-edit');
        const { DEFAULT_STYLE } = await import('../core/presets');
        const { clips, wordsByClip, silencesByClip, combinedAudio, warnings, asrModel } = await openClips(files, transcriber, step, precision.request);
        const refs = buildClipRefs(clips);
        const allWords = assembledWords(refs, wordsByClip);
        const allSilences = assembledSilences(refs, silencesByClip);
        const total = refs.reduce((s, c) => s + c.duration, 0);
        const plan = autoEdit(total, allSilences, allWords, DEFAULT_STYLE, { clips: refs });
        a = { media: clips[0]!.media, audio: combinedAudio, words: allWords, silences: allSilences, warnings, asrModel, plan } as any;
        (a as any).__multi = { clips, refs, combinedAudio, wordsByClip, silencesByClip };
      }
      if (gen !== prepGen.current) return;
      setPrepared({ a, primary });
      setStatus({ kind: 'idle' });
    } catch (err) {
      if (gen !== prepGen.current) return;
      fail(err);
      setPrepAway(false);
      setCreativePhase('home');
    } finally {
      release();
    }
  }

  /** Vídeos preparados + perguntas respondidas: aplica as escolhas e abre o primeiro rascunho. */
  useEffect(() => {
    if (!prepared || !setupDone) return;
    const { a, primary } = prepared;
    setPrepared(null);
    setSetupDone(false);
    const durationSec = a.plan.clips.reduce((total, clip) => total + clip.duration, 0);
    a.plan = produceFirstDraft(a.plan, { durationSec, words: a.words }, a.silences, creativeSetup).plan;
    // A fresh landscape draft has no verified face track. Preserve the whole frame.
    const { width, height } = a.plan.output;
    if (a.media.width > a.media.height && width < height && a.plan.framing.mode === 'smart') {
      a.plan = { ...a.plan, framing: { ...a.plan.framing, mode: 'fit', fill: 'blur' } };
    }
    setFirstDraft(true);
    setCreativePhase('home');
    startProject(a, primary);
  }, [prepared, setupDone]);

  /**
   * Sair das perguntas antes do fim. Até a 0.48 isso descartava a preparação e obrigava a escolher o
   * vídeo de novo (teste da v0.48). Agora a preparação continua e o início mostra como voltar a ela.
   */
  function leaveSetup() {
    setCreativePhase('home');
    setPrepAway(true);
  }

  /** Descarta de vez a preparação em andamento (botão no início). */
  function discardPrep() {
    prepGen.current++;
    prepInput.current = null;
    setPrepared(null);
    setSetupDone(false);
    setPrepAway(false);
    setStatus({ kind: 'idle' });
    setCreativePhase('home');
  }

  /** Recomeça a preparação com a escolha de legenda atual (ex.: trocou para a Rápida no meio do download). */
  function restartPrep() {
    const input = prepInput.current;
    if (!input) return;
    prepGen.current++;
    setPrepared(null);
    void onFile(input.files, true, true);
  }

  /** Abre no editor o resultado de uma análise (vídeo novo, vários clipes ou um clipe do criador de clipes) e começa a salvar. */
  function startProject(a: Awaited<ReturnType<typeof import('./pipeline').analyze>>, primary: File, name?: string, faceTracks?: import('../media/face-analysis').FaceTracks) {
    setAsrModel(a.asrModel);
    const id = newProjectId(Date.now());
    const h = createHistory(a.plan);
    setProjectId(id);
    setSavedFor(null);
    setVersions(noVersions);
    setVersionsSaved(noVersions);
    const multi = (a as any).__multi as { clips: import('../media/multi').OpenedClip[]; refs: import('../core/types').ClipRef[]; wordsByClip: Record<string, import('../core/types').Word[]>; silencesByClip: Record<string, import('../core/types').TimeRange[]> } | undefined;
    // O arquivo inicialmente escolhido pode ser inválido; o projeto pertence ao primeiro válido.
    const canonicalBlob = multi?.clips[0]?.file ?? primary;
    const canonicalName = multi?.clips[0]?.name ?? primary.name;
    setFileName(canonicalName);
    const projectTitle = name ?? nameFromFile(canonicalName);
    setProjectName(projectTitle);
    // Build clipSources map for player/export from opened clips
    let clipSources: Map<string, import('../media/sources').ClipSource> | null = null;
    if (multi) {
      clipSources = new Map();
      for (const c of multi.clips) {
        clipSources.set(c.id, { id: c.id, video: c.media.video, width: c.media.width, height: c.media.height });
      }
    }
    const opened: Session = {
      file: canonicalBlob,
      sourceMaps: a.sourceMaps,
      fileName: canonicalName,
      media: a.media,
      audio: a.audio,
      ctx: { durationSec: (a.plan as any)?.clips ? (a.plan as any).clips.reduce((s:number,c:any)=>s+c.duration,0) : a.media.durationSec, words: a.words },
      silences: a.silences,
      warnings: a.warnings,
      peaks: peaksOf(a.audio),
      clipSources: clipSources,
      openedClips: multi?.clips ?? null,
      clipWords: multi?.wordsByClip,
      clipSilences: multi?.silencesByClip,
      clipAudios: multi ? new Map(multi.clips.filter((c) => c.audio !== null).map((c): [string, import('../media/audio').DecodedAudio] => [c.id, c.audio!])) : null,
      originalVideo: { name: canonicalName, size: canonicalBlob.size, durationSec: a.media.durationSec },
      ...(faceTracks && Object.keys(faceTracks).length ? { faceTracks } : {}),
    } as any;
    setSession(opened);
    setHistory(h);
    setStatus({ kind: 'ready' });
    if (storageAvailable() && fs) {
      // Ordem que sobrevive a fechar a aba no meio (v0.16): primeiro as edições (project.json + meta.json, poucos KB),
      // depois "aberto por último", e só então a cópia do vídeo, que pode levar vários segundos ou não caber.
      // Antes a cópia ia primeiro: fechar a aba durante ela deixava uma pasta sem dados ("Projeto que não abre").
      const first = snapshot(opened, h, noVersions);
      setSaveFailed(false);
      void enqueue(() => saveProjectData(fs, id, first, projectTitle, first.savedAt)).then(
        () => {
          setSavedFor((cur) => cur ?? h);
          void enqueue(() => setCurrent(fs, id)).catch(() => undefined);
          if (multi && multi.clips.length > 1) {
            storeMultiCopies(id, multi.clips);
          } else {
            void storeCopy(id, canonicalBlob);
          }
          void storeThumb(id, a.media, a.plan);
        },
        (err) => {
          // sem os dados do projeto, uma cópia do vídeo só ocuparia espaço
          setSaveFailed(true);
          setCopy('failed');
          notify(toAppError(err, 'SALVAR_FALHOU'));
        },
      );
    } else {
      setCopy('failed');
      notify(new AppError('SALVAR_FALHOU', 'navigator.storage.getDirectory indisponível'));
    }
  }

  function setMode(m: LandingMode) {
    setModeState(m);
    try {
      window.history.replaceState(null, '', m === 'clipes' ? '#clipes' : `${location.pathname}${location.search}`);
    } catch {
      // sem histórico (página em quadro): o modo vale só nesta tela
    }
  }

  /** Modo Clipes: analisa o vídeo longo (ou reaproveita a análise guardada) e abre a lista de momentos. */
  async function onLongFile(file: File) {
    setStatus({ kind: 'idle' });
    setFlash(null);
    setNotices([]);
    setFileName(file.name);
    setLongWork(true);
    try {
      const { analyzeLong } = await import('./clip-pipeline');
      const long = await analyzeLong(file, transcriber, step, { asrMode: precision.request, fs: storageAvailable() ? fs : null });
      releaseWork(clipWork);
      const { newClipWork } = await import('./ClipMaker');
      setClipWork(newClipWork(long));
      setClipView(true);
      setStatus({ kind: 'idle' });
    } catch (err) {
      fail(err);
    } finally {
      setLongWork(false);
    }
  }

  /** "Abrir no editor" num clipe: vira um projeto normal (sem transcrever de novo). */
  function openClipInEditor(p: PreparedClip, title: string) {
    setClipView(false);
    setNotices([]);
    startProject({ media: p.media, audio: p.audio, plan: p.plan, words: p.words, silences: p.silences, warnings: p.notices, sourceMaps: p.sourceMaps, asrModel: clipWork?.long.asrModel ?? null }, p.file, title, p.faceTracks);
  }

  /** Acrescentar clipes no projeto aberto sem substituir as edições existentes. */
  async function onAddClips(files: File[], limitsChecked = false): Promise<void> {
    if (!session || !history || !files.length || addingClips.current) return;
    setImportWarn(null);
    if (!limitsChecked) {
      const clipsNow = history.present.clips;
      const over = await importProblems(files, { count: clipsNow.length, durationSec: clipsNow.reduce((sum, c) => sum + c.duration, 0) });
      if (over) {
        setImportWarn({ files, check: over, mode: 'add' });
        return;
      }
    }
    addingClips.current = true;
    step({ label: 'Adicionando clipes ao projeto', phase: 'abrir', fraction: null });
    const initialSession = session;
    const initialHistory = history;
    if (initialHistory.present.clips.length + files.length > IMPORT_LIMITS.maxFiles) {
      notify(new AppError('CLIPES_DEMAIS', `${initialHistory.present.clips.length + files.length}/${IMPORT_LIMITS.maxFiles}`));
      addingClips.current = false;
      setStatus({ kind: 'ready' });
      return;
    }
    try {
      const space = await checkSpace(files);
      if (space) throw space;
      const existingClips = initialHistory.present.clips;
      const currentIds = [...existingClips.map(c => c.id), ...Array.from(session.clipSources?.keys() ?? [])];
      const firstNumber = 1 + Math.max(0, ...currentIds.map(id => Number(id.slice(1)) || 0));
      const { openClips, buildClipRefs, combineAudios } = await import('../media/multi');
      const opened = await openClips(files, transcriber, step, precision.request, firstNumber);
      const extraRefs = buildClipRefs(opened.clips);
      const oldWords = initialSession.clipWords ?? unplaceWords(existingClips, initialSession.ctx.words);
      const oldSilences = initialSession.clipSilences ?? unplaceRanges(existingClips, initialSession.silences);
      const allWords = { ...oldWords, ...opened.wordsByClip };
      const allSilences = { ...oldSilences, ...opened.silencesByClip };
      const { appendClipsToPlan } = await import('../editorial/clip-append');
      const nextPlan = appendClipsToPlan(initialHistory.present, extraRefs, allWords, allSilences);
      const nextHistory = commitEdit(initialHistory, nextPlan);
      const sources = new Map(initialSession.clipSources ?? [
        [existingClips[0]!.id, {
          id: existingClips[0]!.id,
          video: initialSession.media.video,
          width: initialSession.media.width,
          height: initialSession.media.height,
        }],
      ]);
      const audios = new Map(initialSession.clipAudios ?? (
        initialSession.audio ? [[existingClips[0]!.id, initialSession.audio]] : []
      ));
      for (const c of opened.clips) {
        sources.set(c.id, { id: c.id, video: c.media.video, width: c.media.width, height: c.media.height });
        if (c.audio) audios.set(c.id, c.audio);
      }
      const combined = combineAudios(nextPlan.clips, Object.fromEntries(audios), allSilences);
      setSession({
        ...initialSession,
        warnings: [...initialSession.warnings, ...opened.warnings],
        clipSources: sources,
        clipAudios: audios,
        clipWords: allWords,
        clipSilences: allSilences,
        audio: combined,
        peaks: peaksOf(combined),
        originalVideo: initialSession.originalVideo ?? {
          name: initialSession.fileName, size: initialSession.file.size,
          durationSec: initialSession.media.durationSec,
        },
        openedClips: [...(initialSession.openedClips ?? []), ...opened.clips],
        ctx: { durationSec: totalDuration(nextPlan.clips), words: placeWords(nextPlan.clips, allWords) },
        silences: placeRanges(nextPlan.clips, allSilences),
      });
      setHistory(nextHistory);
      setAsrModel(opened.asrModel ?? null);
      setCopy('pending');
      if (fs && projectId) {
        const id = projectId;
        void enqueue(async () => {
          const { saveClipVideo } = projectLibrary;
          for (const c of opened.clips) await saveClipVideo(fs, id, c.id, c.file);
        }).then(() => setCopy('done')).catch((err) => {
          setCopy('failed');
          notify(new AppError('SALVAR_FALHOU', `Novos clipes: ${describeError(err)}`));
        });
      } else {
        setCopy('failed');
        notify(new AppError('SALVAR_FALHOU', 'Armazenamento local indisponível para novos clipes.'));
      }
      setStatus({ kind: 'ready' });
    } catch (err) {
      notify(toAppError(err, 'ABRIR_FALHOU'));
      setStatus({ kind: 'ready' });
    } finally {
      addingClips.current = false;
    }
  }

  /** Tudo o que vai para project.json, a partir do que está aberto no editor. */
  function snapshot(s: Session, h: History<EditPlan>, v: PlanVersion[]): SavedProject {
    return makeProject({
      appVersion: APP_VERSION,
      savedAt: new Date().toISOString(),
      video: s.originalVideo ?? { name: s.fileName, size: s.file.size, durationSec: s.media.durationSec },
      words: s.clipWords ? placeWords(h.present.clips, s.clipWords) : s.ctx.words,
      silences: s.clipSilences ? placeRanges(h.present.clips, s.clipSilences) : s.silences,
      sourceMaps: s.sourceMaps,
      faceTracks: s.faceTracks,
      clipAnnotations: s.clipWords
        ? Object.fromEntries(Object.entries(s.clipWords).map(([id, words]) => [id, { words, silences: s.clipSilences?.[id] ?? [] }]))
        : undefined,
      warnings: s.warnings.map((w) => ({ key: w.key, detail: w.detail })),
      history: h,
      versions: v,
    });
  }

  /** Grava agora o que ainda não foi salvo (antes de fechar ou trocar de projeto). */
  async function saveNow(): Promise<boolean> {
    if (!dirty) return true;
    if (!fs || !session || !history || !projectId) return false;
    const project = snapshot(session, history, versions);
    const id = projectId;
    const name = projectName || nameFromFile(session.fileName);
    try {
      await enqueue(() => saveProjectData(fs, id, project, name, project.savedAt));
      setSavedFor(history);
      setVersionsSaved(versions);
      setSaveFailed(false);
      if (copy === 'done') setNotices((list) => list.filter((n) => n.key !== 'SALVAR_FALHOU'));
      return true;
    } catch (err) {
      setSaveFailed(true);
      notify(toAppError(err, 'SALVAR_FALHOU'));
      return false;
    }
  }

  // Salva automaticamente a cada mudança (com pequena espera para agrupar edições rápidas).
  useEffect(() => {
    if (!dirty || !projectId || !storageAvailable() || blockedExit) return;
    const timer = setTimeout(() => void saveNow(), 300);
    return () => clearTimeout(timer);
  }, [session, history, dirty, versions, projectId, blockedExit]);

  /** "Fechar projeto": volta para Meus projetos; o projeto continua salvo. */
  async function closeProject(discard = false) {
    if (session && history && projectId) {
      if (!discard && !(await saveNow())) return setBlockedExit('close');
      if (!discard) await storeThumb(projectId, session.media, history.present);
    }
    if (fs) await enqueue(() => setCurrent(fs, null)).catch(() => undefined);
    resetSession();
    setFocusProjects(true);
    await refreshProjects();
  }

  async function askDelete(target: DeleteTarget) {
    setDeleteTarget(target);
    if (target.sizeBytes === null && fs) {
      const size = await enqueue(() => dirSize(fs, [...PROJECTS_DIR, target.id])).catch(() => null);
      setDeleteTarget((t) => (t && t.id === target.id ? { ...t, sizeBytes: size } : t));
    }
  }

  async function confirmDelete(target: DeleteTarget) {
    if (!fs) return;
    try {
      const freed = await enqueue(() => deleteProject(fs, target.id));
      if (target.id === projectId) resetSession();
      setFlash(`Projeto "${target.name}" apagado. Liberou ${formatBytes(freed)}. O vídeo original continua no seu computador.`);
    } catch (err) {
      notify(new AppError('APAGAR_FALHOU', `${target.name}: ${describeError(err)}`));
    }
    setDeleteTarget(null);
    await refreshProjects();
  }

  async function rename(id: string, name: string) {
    if (!fs) return;
    try {
      const meta = await enqueue(() => renameProject(fs, id, name));
      if (meta && id === projectId) setProjectName(meta.name);
    } catch (err) {
      notify(toAppError(err, 'SALVAR_FALHOU'));
    }
    await refreshProjects();
  }

  async function duplicate(id: string) {
    if (!fs) return;
    try {
      // sem bloquear pelo número do navegador (no Brave ele é menor que o real, #72): se faltar espaço, a cópia falha e avisa
      const copy = await enqueue(() => duplicateProject(fs, id, newProjectId(Date.now()), new Date().toISOString()));
      if (copy) setFlash(`Projeto duplicado: "${copy.name}".`);
    } catch (err) {
      notify(new AppError('DUPLICAR_FALHOU', describeError(err)));
    }
    await refreshProjects();
  }

  async function downloadProjectBackup(id: string) {
    if (!fs || archiveBusy) return;
    setArchiveBusy(true);
    try {
      const archive = await enqueue(() => exportProjectBackup(fs, id));
      const url = URL.createObjectURL(archive);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `motion4free-${id}.m4f`;
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      // Browsers need time to start the download before the Blob URL is revoked.
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      setFlash('Backup completo gerado. Guarde o arquivo .m4f fora do navegador.');
    } catch (error) {
      notify(toAppError(error, 'SALVAR_FALHOU'));
    } finally {
      setArchiveBusy(false);
    }
  }

  async function importProjectBackup(file: File) {
    if (!fs || archiveBusy) return;
    setArchiveBusy(true);
    try {
      await enqueue(() => restoreProjectBackup(fs, file));
      setFlash('Backup restaurado como novo projeto. Seus projetos anteriores foram preservados.');
      setFocusProjects(true);
      await refreshProjects();
    } catch (error) {
      notify(toAppError(error, 'SALVAR_FALHOU'));
    } finally {
      setArchiveBusy(false);
    }
  }

  /** Algo foi apagado pela tela Armazenamento. */
  async function storageChanged(deletedProject: string | null, everything: boolean) {
    if (everything) {
      // "Apagar tudo" limpou o localStorage; a memória da aba também esquece chaves e escolha de IA
      forgetAllKeys();
      resetAiSettings();
      resetAsrRoute();
    }
    if (everything || (deletedProject && deletedProject === projectId)) resetSession();
    await refreshProjects();
  }

  const busy = status.kind === 'working';
  const openStorage = () => openSettings('armazenamento');
  const saved = !!history && savedFor === history && versionsSaved === versions && copy === 'done';
  const saveState: SaveState = saved ? 'saved' : !saveFailed && storageAvailable() && copy !== 'failed' ? 'saving' : 'off';

  const pendingClips = pending ? referencedClips(pending.project) : [];
  const pendingMulti = pendingClips.length > 1 || (pendingClips.length === 1 && pendingClips[0]!.id !== 'c1');
  const pendingNotice = pending && (
    <div className="notice warning" role="status" data-testid={pendingMulti ? 'warning-M4F-615' : 'warning-M4F-604'}>
      <p>
        {pendingMulti ? (
          <><b className="code">Aviso M4F-615</b>: Selecione novamente os {pendingClips.length} arquivos originais deste projeto, de uma vez. Suas edições continuam guardadas.</>
        ) : (
          <><b className="code">Aviso M4F-604</b>: Para continuar o projeto salvo, escolha de novo o vídeo original (<b>{pending.project.video.name}</b>). Suas edições estão guardadas.</>
        )}
      </p>
      <div className="notice-row">
        <button className="sm" onClick={() => void closeProject()} data-testid="start-over">
          Voltar para Meus projetos
        </button>
      </div>
    </div>
  );
  const appNotices = (
    <>
      {status.kind === 'error' && <ErrorBox error={status.error} kind="error" />}
      {notices.map((n) => (
        <ErrorBox key={n.code} error={n} kind="warning" onDismiss={() => setNotices((list) => list.filter((x) => x.code !== n.code))} />
      ))}
      {importWarn && (
        <ImportLimitWarning
          files={importWarn.files}
          check={importWarn.check}
          adding={importWarn.mode === 'add'}
          onContinue={(kept) => {
            const mode = importWarn.mode;
            setImportWarn(null);
            if (mode === 'add') void onAddClips(kept, true);
            else void onFile(kept, false, true);
          }}
          onLongMode={importWarn.mode === 'new' && importWarn.files.length === 1 ? () => { const f = importWarn.files[0]!; setImportWarn(null); void onLongFile(f); } : undefined}
          onCancel={() => setImportWarn(null)}
        />
      )}
      {spaceWarn && (
        <div className="space-warn" data-testid="space-warning" style={{ display: 'grid', gap: 'var(--s-2)' }}>
          <ErrorBox error={spaceWarn.error} kind="warning" />
          <div className="notice-row">
            <button className="sm primary" onClick={() => void onFile(spaceWarn.files, true, true)} data-testid="space-continue">
              Continuar mesmo assim
            </button>
            <button className="sm" onClick={openStorage} data-testid="space-storage">
              Liberar espaço (Armazenamento)
            </button>
            <button className="sm ghost" onClick={() => setSpaceWarn(null)} data-testid="space-cancel">
              Cancelar
            </button>
          </div>
        </div>
      )}
    </>
  );

  function resumeExit(discard: boolean) {
    setBlockedExit(null);
    if (blockedExit === 'close') void closeProject(discard);
    else if (blockedExit) void onFile(blockedExit, true, true, discard);
  }

  const overlays = (
    <>
      {blockedExit && (
        <Dialog title="Alterações não salvas" onClose={() => setBlockedExit(null)} testId="save-guard">
          <p><b className="code">M4F-601</b> · O navegador não gravou as últimas alterações. Se sair agora, você vai perdê-las.</p>
          <div className="m4f-dialog-actions">
            <button className="ghost danger" onClick={() => resumeExit(true)} data-testid="discard-save">Sair sem salvar</button>
            <button data-autofocus onClick={() => setBlockedExit(null)}>Continuar editando</button>
            {fs && <button className="primary" onClick={() => resumeExit(false)} data-testid="retry-save">Tentar salvar e sair</button>}
          </div>
        </Dialog>
      )}
      <SettingsHost
        precision={precision}
        storage={storage}
        currentProjectId={projectId}
        onProjectDeleted={(id) => void storageChanged(id, false)}
        onEverythingDeleted={() => void storageChanged(null, true)}
      />
      {deleteTarget && <DeleteProjectDialog target={deleteTarget} onCancel={() => setDeleteTarget(null)} onConfirm={() => confirmDelete(deleteTarget)} />}
    </>
  );

  if (session && history) {
    return (
      <>
        <Suspense fallback={<div className="editor-loading" role="status" data-testid="editor-loading"><ProgressPanel progress={{ label: 'Abrindo o editor', phase: 'abrir', fraction: null }} compact /></div>}>
        <Editor
          session={session}
          history={history}
          onHistory={setHistory}
          onFaceTracks={(tracks) => { setSession((current) => current ? { ...current, faceTracks: tracks } : current); setSavedFor(null); }}
          versions={versions}
          onVersions={setVersions}
          disabled={busy}
          saveState={saveState}
          onHome={() => void closeProject()}
          onRetrySave={dirty && saveFailed && fs ? () => void saveNow() : undefined}
          asrModel={asrModel}
          initialReview={firstDraft}
          music={music}
          musicLoading={musicLoading}
          onPickMusic={pickMusic}
          onReplaceFile={(f: File|File[]) => void onFile(f)}
          onAddClips={(files: File[]) => void onAddClips(files)}
          projectMenu={
            <ProjectMenu
              name={projectName || nameFromFile(session.fileName)}
              busy={busy}
              canSave={!!fs && !!projectId}
              onRename={(n) => projectId && void rename(projectId, n)}
              onReplaceFile={(f) => void onFile(f)}
              onClose={() => void closeProject()}
              onDelete={() => projectId && void askDelete({ id: projectId, name: projectName || nameFromFile(session.fileName), videoName: session.fileName, sizeBytes: null })}
              onStorage={openStorage}
            />
          }
          noticeCount={notices.length + session.warnings.length + Number(status.kind === 'error') + Number(!!spaceWarn)}
          notices={
            <>
              {status.kind === 'working' && (
                <div className="notice progress-notice">
                  <ProgressPanel progress={status.progress} compact testId="editor-work-progress" />
                </div>
              )}
              {copyProgress && (
                <div className="notice progress-notice">
                  <ProgressPanel progress={copyProgress} compact testId="copy-progress" />
                </div>
              )}
              {appNotices}
              {session.warnings.map((w, index) => (
                <ErrorBox key={`${w.code}-${index}`} error={w} kind="warning" />
              ))}
            </>
          }
        />
        </Suspense>
        {overlays}
      </>
    );
  }
  if (!pending && creativePhase === 'setup') {
    if (setupDone && status.kind === 'working') return <><Processing progress={status.progress} fileName={prepLabel} />{overlays}</>;
    return <>
      <CreativeSetupScreen
        value={creativeSetup}
        onChange={updateSetup}
        startAtReview={setupReturning}
        prep={{
          fileLabel: prepLabel,
          progress: status.kind === 'working' ? status.progress : null,
          ready: !!prepared,
          settingsChanged: !prepared && !!prepInput.current && prepInput.current.request !== JSON.stringify(precision.request),
          onRestart: restartPrep,
        }}
        onComplete={(setup) => { updateSetup(setup); markSetupCompleted(); setSetupDone(true); }}
        onBack={leaveSetup}
      />
      {overlays}
    </>;
  }
  if (status.kind === 'working' && !prepAway)
    return longWork ? (
      <Processing progress={status.progress} fileName={fileName} title="Procurando os melhores momentos" note="Vídeo longo: transcrever leva de alguns minutos a quase uma hora, conforme o computador. Deixe a aba aberta; se fechar, a análise que já terminou fica guardada e o mesmo arquivo abre direto." />
    ) : (
      <Processing progress={status.progress} fileName={fileName} />
    );
  if (clipView && clipWork)
    return (
      <>
        <Suspense fallback={<div role="status" data-testid="clips-loading"><ProgressPanel progress={{ label: 'Abrindo os clipes', phase: 'abrir', fraction: null }} compact /></div>}>
        <ClipMaker
          work={clipWork}
          onWork={(update) => setClipWork((w) => (w ? update(w) : w))}
          onOpenInEditor={openClipInEditor}
          onBack={() => {
            setClipView(false);
            setMode('clipes');
            void refreshProjects();
          }}
          onStorage={openStorage}
        />
        </Suspense>
        {overlays}
      </>
    );
  return (
    <>
      <Landing
        onFile={(f) => void onFile(f)}
        busy={busy}
        pendingName={pending?.project.video.name ?? null}
        pendingClipCount={pendingMulti ? pendingClips.length : undefined}
        options={!pending && <AsrPrecisionSummary precision={precision} disabled={busy} />}
        focusProjects={focusProjects}
        onProjectsFocused={() => setFocusProjects(false)}
        mode={mode}
        onMode={setMode}
        onLongFile={(f) => void onLongFile(f)}
        prepResume={
          prepAway && !pending && (
            <div className="lp-resume" data-testid="prep-resume">
              <span>
                {prepared
                  ? `${prepLabel} está pronto. Termine as escolhas para abrir o rascunho.`
                  : status.kind === 'working'
                    ? `Preparando ${prepLabel}: ${status.progress.label}${status.progress.fraction !== null ? ` (${Math.round(status.progress.fraction * 100)}%)` : ''}.`
                    : `Preparando ${prepLabel}.`}
              </span>
              <button className="sm primary" onClick={() => { setPrepAway(false); setCreativePhase('setup'); }} data-testid="prep-resume-open">
                Continuar
              </button>
              <button className="sm ghost" onClick={discardPrep} data-testid="prep-resume-discard">
                Descartar
              </button>
            </div>
          )
        }
        clipResume={
          clipWork &&
          !pending && (
            <div className="lp-resume" data-testid="clips-resume">
              <span>
                Clipes de <b>{clipWork.long.file.name}</b> continuam abertos ({clipWork.items.filter((it) => it.checked).length} {clipWork.items.filter((it) => it.checked).length === 1 ? 'escolhido' : 'escolhidos'}).
              </span>
              <button className="sm primary" onClick={() => setClipView(true)} data-testid="clips-resume-open">
                Voltar aos clipes
              </button>
              <button
                className="sm ghost"
                onClick={() => {
                  releaseWork(clipWork);
                  setClipWork(null);
                }}
              >
                Fechar
              </button>
            </div>
          )
        }
        projects={
          listing ? <span role="status">…</span> : <ProjectsList
            projects={projects}
            busy={busy || archiveBusy}
            onOpen={(id) => void openProject(id)}
            onRename={(id, n) => void rename(id, n)}
            onDuplicate={(id) => void duplicate(id)}
            onBackup={(id) => void downloadProjectBackup(id)}
            onRestore={(file) => void importProjectBackup(file)}
            onDelete={(p) => void askDelete({ id: p.id, name: p.name, videoName: p.video.name, sizeBytes: p.sizeBytes })}
            onStorage={openStorage}
          />
        }
        notices={
          (pendingNotice || flash || status.kind === 'error' || notices.length > 0 || spaceWarn || importWarn) && (
            <div className="land-notices">
              {flash && (
                <p className="m4f-callout ok" role="status" data-testid="flash">
                  {flash}
                </p>
              )}
              {pendingNotice}
              {appNotices}
            </div>
          )
        }
      />
      {overlays}
    </>
  );
}
