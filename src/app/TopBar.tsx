import { useSyncExternalStore, type ReactNode } from 'react';
import { Check, CloudOff, Download, Moon, Redo2, Settings, Sun, Undo2 } from 'lucide-react';
import { openSettings, type SettingsSection } from './settings/route';
import { LanguageToggle } from './LanguageToggle';

export type SaveState = 'saved' | 'saving' | 'off';

export type Theme = 'dark' | 'light';
const THEME_KEY = 'm4f-tema';

function readTheme(): Theme {
  try {
    return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

let theme: Theme = typeof localStorage === 'undefined' ? 'dark' : readTheme();
const themeListeners = new Set<() => void>();
const subscribeTheme = (l: () => void) => {
  themeListeners.add(l);
  return () => {
    themeListeners.delete(l);
  };
};

/** Troca o tema do app inteiro (escuro padrão; claro opcional, lembrado neste navegador). */
export function setTheme(next: Theme): void {
  theme = next;
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // sem armazenamento: o tema vale só nesta visita
  }
  themeListeners.forEach((l) => l());
}

/** Tema da interface. Desde a v0.27 a escolha fica em Configurações › Editor e aparência. */
export function useTheme(): [Theme, () => void] {
  const t = useSyncExternalStore(subscribeTheme, () => theme, () => theme);
  return [t, () => setTheme(t === 'dark' ? 'light' : 'dark')];
}

export function ThemeToggle() {
  const [t, toggle] = useTheme();
  return (
    <button className="icon ghost theme-toggle" onClick={toggle} aria-label={t === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'} data-tip={t === 'dark' ? 'Tema claro' : 'Tema escuro'}>
      {t === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  );
}

/**
 * Botão de Configurações, sempre visível (com nome, não só ícone) em todas as telas.
 * Desde a v0.40 vem junto do botão de idioma EN/PT, para o idioma também estar em todas as telas.
 */
export function SettingsButton({ section, compact = false }: { section?: SettingsSection; compact?: boolean }) {
  return (
    <span className="settings-cluster">
      <LanguageToggle />
      <SettingsOnlyButton section={section} compact={compact} />
    </span>
  );
}

function SettingsOnlyButton({ section, compact }: { section?: SettingsSection; compact: boolean }) {
  return (
    <button className="ghost settings-btn" onClick={() => openSettings(section)} data-testid="open-settings" aria-label="Configurações" data-tip="IA, legenda, armazenamento, aparência e privacidade">
      <Settings size={17} aria-hidden />
      <span className={compact ? 'sr-only' : 'hide-sm'}>Configurações</span>
    </button>
  );
}

export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className="logo-mark">
      <rect width="32" height="32" rx="8" fill="var(--brand)" />
      <path d="M9 22V10l7 7 7-7v12" fill="none" stroke="var(--brand-ink)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

interface Props {
  fileName: string;
  saveState: SaveState;
  onHome?: () => void;
  onRetrySave?: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  /** não usado desde a v0.32: "Começar outro vídeo" fica na aba Mídia */
  onReplaceFile?: (f: File) => void;
  busy?: boolean;
  onExport: () => void;
  exporting: number | null;
  exportDisabled: boolean;
  /** menu do projeto (nome clicável: renomear, fechar, apagar, armazenamento) */
  menu?: ReactNode;
  workspaceControls?: ReactNode;
}

export function TopBar({ fileName, saveState, onHome, onRetrySave, canUndo, canRedo, onUndo, onRedo, onExport, exporting, exportDisabled, menu, workspaceControls }: Props) {
  const project = fileName.replace(/\.[^.]+$/, '');
  return (
    <header className="topbar">
      <div className="topbar-left">
        <a className="brand" href="./" onClick={onHome ? e => { e.preventDefault(); onHome(); } : undefined} aria-label="Motion4Free">
          <Logo />
          <span className="brand-name">Motion4Free</span>
        </a>
        <span className="topbar-sep" aria-hidden />
        <div className="project">
          {menu ?? (
            <span className="project-name" title={fileName}>
              {project}
            </span>
          )}
          {onRetrySave ? (
            <button className="save-retry ghost sm" onClick={onRetrySave} data-testid="save-retry">
              <CloudOff size={14} aria-hidden /> Falha ao salvar · Tentar de novo
            </button>
          ) : (
            <span role="status" className={`save-state ${saveState}`} data-testid={saveState === 'saved' ? 'saved' : 'saving'}>
              {saveState === 'saved' ? (
                <>
                  <Check size={13} aria-hidden /> Salvo neste navegador
                </>
              ) : saveState === 'saving' ? (
                <>
                  <span className="dot" aria-hidden /> Salvando…
                </>
              ) : (
                <>
                  <CloudOff size={13} aria-hidden /> Não salva neste navegador
                </>
              )}
            </span>
          )}
        </div>
      </div>
      <div className="topbar-right">
        {workspaceControls}
        <button className="icon ghost" onClick={onUndo} disabled={!canUndo} data-testid="undo" aria-label="Desfazer" aria-keyshortcuts="Control+Z" data-tip="Desfazer (Ctrl+Z)">
          <Undo2 size={18} />
        </button>
        <button className="icon ghost" onClick={onRedo} disabled={!canRedo} data-testid="redo" aria-label="Refazer" aria-keyshortcuts="Control+Shift+Z" data-tip="Refazer (Ctrl+Shift+Z)">
          <Redo2 size={18} />
        </button>
        <span className="topbar-sep" aria-hidden />
        <SettingsButton />
        <button className="primary export-btn" onClick={onExport} disabled={exportDisabled} data-testid="export">
          {exporting !== null ? <span className="spinner dark" aria-hidden /> : <Download size={16} aria-hidden />}
          {exporting !== null ? `Exportando ${Math.round(exporting * 100)}%` : 'Exportar'}
        </button>
      </div>
    </header>
  );
}
