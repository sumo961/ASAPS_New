import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { Header } from './components/Header';
import { resolveLayoutMode } from './utils/projectLayoutMode';
import { migrateFixedToResponsive, migrateResponsiveToFixed } from './utils/projectLayoutMigrator';
import { initializeLocationsFromSchema } from './utils/SchemaLocationInitializer';
import { Sidebar } from './components/Sidebar';
import { WorkspaceView } from './components/WorkspaceView';
import { Inspector } from './components/Inspector';
import { PreviewWindow } from './pages/PreviewWindow';
import { DebugWindow } from './pages/DebugWindow';
import { IdeatorWindow } from './pages/IdeatorWindow';
import { CoDesignerWindow } from './pages/CoDesignerWindow';
import { StartWindow } from './pages/StartWindow';
import { previewWindowManager, type PreviewWindowState } from './services/PreviewWindowManager';
import { debugWindowManager } from './services/DebugWindowManager';
import { ideatorWindowManager } from './services/IdeatorWindowManager';
import { coDesignerWindowManager } from './services/CoDesignerWindowManager';
import { buildStoryDigest } from './utils/storyDigest';
import { applyChangeProposals } from './utils/applyChangeProposals';
import { mergeGeneratedVariables } from './utils/generatedVariables';
import { findWiringSite } from './utils/choiceWiring';
import { describeEffect, describeCondition } from './utils/wiringVocabulary';
import { buildStructuralSummary } from './utils/structuralSummary';
import { buildWorkspaceKG } from './components/knowledgeGraph/kgAdapter';
import { CODESIGNER_CONTEXT_KEY } from './components/ai/codesigner/useCoDesigner';
import { getAIService } from './services';
import type { StoryGenerationRequest } from './types/ai';
import { GlobalSettingsInspector } from './components/settings/GlobalSettingsInspector';
import { useStoryBuilder } from './hooks/useStoryBuilder';
import { CharacterManager } from './components/characters/CharacterManager';
import { StoryDataWindow } from './components/storyData/StoryDataWindow';
import { WelcomeCard } from './components/WelcomeCard';
import {
  CharacterDevelopmentDialog,
  type CharacterDevelopmentSession,
} from './components/characters/CharacterDevelopmentDialog';
import { BulkRelinkDialog } from './components/characters/BulkRelinkDialog';
import { findReferencesByName, relinkReferences } from './components/characters/relinkReferences';
import { detectRenames, planLinkedSpeakerRefresh, renameSpeakerVoices } from './components/characters/renameCharacter';
import { AssetManager } from './components/assets/AssetManager';
import { ImportAsmlDialog } from './components/ImportAsmlDialog';
import { ImportTwineDialog } from './components/ImportTwineDialog';
import { MergeStoryDialog } from './components/MergeStoryDialog';
import { UpdateFromCopyDialog } from './components/UpdateFromCopyDialog';
import { noteDeletion, forgetDeletedBeats, type DeletedBeat } from './utils/deletedBeats';
import { RecentlyDeletedBeatsDialog } from './components/RecentlyDeletedBeatsDialog';
import { computeMerge, type MergeSourceAnalysis, type CharacterDecision } from './utils/projectMerge';
import { deserializeBeats } from './utils/projectDeserializer';
import { ensureDialogIds } from './utils/choiceWiring';
import { shortenRunawayBeatIds } from './utils/beatIds';
import { cloneBeatsForDuplicate, cloneBeatsForPaste } from './utils/duplicateBeats';
import { getStorageManager } from './storage/StorageManager';
import { v4 as uuidv4 } from 'uuid';
import { Story, ASMLParser, DEFAULT_EMOTION_PALETTE, DEFAULT_TRAIT_MODULATIONS, renameRoleReferences, type AssetManifest, type ImportResult, type EmotionDefinition, type TraitEmotionWeight } from '@asaps/core';
import type { Beat, Cluster, ContainerBeatPosition } from '@asaps/core';
import { getAIValidator } from './services/AIValidator';
import { useSave, useProject, usePersistence } from './contexts/PersistenceContext';
import { RolesProvider } from './contexts/RolesContext';
import { SnapshotNamesContext } from './contexts/SnapshotNamesContext';
import { snapshotUse } from './utils/snapshotUse';
import { StoryStartContext, resolveStoryStart } from './contexts/StoryStartContext';
import { ProjectAssetsProvider } from './contexts/ProjectAssetsContext';
import { Character } from './types/character';
import type { Asset } from './components/assets/AssetManager';
import type { GlobalSettings } from './storage/types';
import { loadProjectData } from './utils/projectDeserializer';
import { normalizeGlobalSettings } from './utils/themeConverter';
import { notifyIfCorrupted } from './utils/projectRepair';
import { downloadProjectAsZip, importProjectFromZip, getProjectDataForExport } from './utils/projectZipManager';
import { SaveUnsavedWorkDialog } from './components/SaveUnsavedWorkDialog';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';
import { isProjectNew, sanitizeFolderName } from './utils/newProjectRegistry';
import { detectVCS } from './vcs/VCSDetector';
import { SaveProjectDialog } from './components/SaveProjectDialog';
import { InputModal } from './components/InputModal';
import { getStorageAdapter } from './storage/HybridStorageAdapter';
import { DirectoryAdapter } from './storage/adapters/DirectoryAdapter';
import { assetToStored, extractBlobFromAsset } from './storage/AssetStorageAdapter';
import { SearchPanel } from './components/search';
import { HelperCommandInput } from './components/ai/HelperCommandInput';
import { FindChangePanel } from './components/FindChangePanel';
import { applyTreeLayoutToBeats, applyClusterAwareTreeLayout, ClusterAwareLayoutResult } from './utils/TreeLayoutAlgorithm';
import { validateAIStory, formatValidationResult } from './utils/aiStoryValidator';
import { storyLinks as storyLinksOf, dedupeLinks } from './utils/storyLinks';
import { importIssuesVisible } from './utils/importIssuesVisible';
import { ImportIssuesBanner, type BrokenTarget } from './components/ImportIssuesBanner';
import { validateProjectAssets } from './utils/assetValidator';
import { MissingAssetsDialog } from './components/settings/MissingAssetsDialog';
import { preloadFonts } from './utils/fontRegistry';
import { useThemes, type ThemeAssetUrls } from './hooks/useThemes';
import { useAIDebug } from './hooks/useAIDebug';
import { getSavedAIConfig } from './hooks/useAI';
import { useCommandManager } from './hooks/useCommandManager';
import { getCommandManager } from './commands/CommandManager';
import { UpdateBeatCommand, AddBeatCommand, DeleteBeatCommand, MoveBeatCommand, MoveBeatInContainerCommand, ResizeClusterCommand, ReparentBeatCommand, ReplaceBeatCommand, type BeatStateMutations } from './commands/BeatCommands';
import { changeBeatType, beatTypeLabel } from './utils/changeBeatType';
import { containerSlotFor, ejectPosition } from './components/graph/clusterDrop';
import { CLUSTER_HEADER_H } from './components/graph/graphStyle';
import { reconcileLegacyMaxTokens } from './utils/aiConfigBudget';
import { analyzeStoryFindings, proposeFixes, planBeatEdit, createGenerationReview, openFindings, describeIgnoredParameters } from './utils/generationReview';
import type { GenerationFinding, FixProposal, GenerationReview } from './types/generationReview';
import { requestAIFix } from './services/findingFixService';
import type { AIFixState } from './components/ImportIssuesBanner';
import { appendAIEdits, coDesignerAppliedEntries, coDesignerDeclinedEntries, reviewProposalEntry, aiFixRejectedEntries, storyLogicFixEntries, type NewAIEditEntry } from './utils/aiEditsLedger';
import type { StoryLogicStore } from './types/storyLogic';
import type { AIEditLedger } from './types/aiEdits';
import { upsertSession, mergeSessions, sessionsNewerThan } from './utils/projectSessions';
import type { IdeatorSessionRecord } from './components/ai/ideator/types';
import type { CoDesignerSession } from './components/ai/codesigner/coDesignerSessionStore';
import { listSessions as listIdeatorSessions, saveSession as saveIdeatorSession } from './components/ai/ideator/ideatorSessionStore';
import { listSessions as listCoDesignerSessions, saveSession as saveCoDesignerSession } from './components/ai/codesigner/coDesignerSessionStore';
import { ApplyFixProposalCommand } from './commands/BeatCommands';
import { BatchCommand } from './commands/BatchCommand';
import { collectAssetUses, planAssetReplace } from './utils/assetReferences';
import type { Command } from './commands/Command';
import { UpdateCharactersCommand, UpdateGlobalSettingsCommand } from './commands/ProjectStateCommands';
import { AIDebugModal } from './components/ai/AIDebugModal';
import { MergeDialogTreesModal } from './components/tools/MergeDialogTreesModal';
import { HtmlExportDialog } from './components/export/HtmlExportDialog';
import { getThemeService } from './services/ThemeService';
import { planThemeCopy, themeGraphicUrls, settingsWithoutAssets } from './utils/themeGraphics';
import { applyGeneratedStory, type ApplyGeneratedStoryDeps } from './utils/applyGeneratedStory';
import { BUILT_IN_THEMES, normalizeTranslationResources } from '@asaps/core';
import { useVCSStatus } from './vcs/VCSStatusProvider';
import { VCSPanel } from './components/vcs/VCSPanel';
import { DiffViewer } from './components/vcs/DiffViewer';
import { VCSToast } from './components/vcs/VCSToast';
import { GitInitDialog } from './components/vcs/GitInitDialog';
import { CloneRepoDialog } from './components/vcs/CloneRepoDialog';
import { NewGitHubProjectDialog } from './components/vcs/NewGitHubProjectDialog';
import { useTranslationState, useTranslationActions } from './contexts/TranslationContext';
import { applyTranslationResource, extractCharacterDisplayNameTranslations } from './export/StoryTranslator';
import { speakerAliasesBetween } from './utils/speakerAliases';
import { speakerGenders, speakerNameGroups } from './services/tts/autoVoices';
import { extractSpeakers } from './utils/speakerUtils';
import { getTTSService } from './services/tts';
import { getSavedTTSConfig } from './hooks/useTTS';
import { notify, confirmAction, errorMessage } from './utils/notify';
import { undoCommandAction } from './utils/undoNotice';
import { resolveExportSpeech } from './utils/exportSpeech';
import { machineStorage } from './utils/machineStorage';
import { useAIFeatures } from './utils/aiFeatures';
import { usePersistedState } from './utils/persistedState';
import { readProjectUiState, writeProjectUiState } from './utils/projectUiState';
import { beatSnapshot, mapsAsEntries } from './utils/beatSnapshot';

// Type declaration for Electron API exposed by preload
declare global {
  interface Window {
    electronAPI?: {
      fs: {
        readFile: (path: string) => Promise<ArrayBuffer>;
        writeFile: (path: string, data: ArrayBuffer | Uint8Array | string) => Promise<void>;
        readDir: (path: string) => Promise<Array<{ name: string; isDirectory: boolean | (() => boolean) }>>;
        mkdir: (path: string) => Promise<void>;
        exists: (path: string) => Promise<boolean>;
        unlink: (path: string) => Promise<void>;
        copyFile: (src: string, dst: string) => Promise<void>;
        stat: (path: string) => Promise<{ size: number; mtime: string; isDirectory: boolean }>;
        watchDir: (path: string, callback: (changedFiles: string[]) => void) => () => void;
        runCommand: (command: string, args: string[], cwd?: string, timeout?: number) => Promise<{ stdout: string; stderr: string; exitCode: number }>;
      };
      dialog?: {
        save: (options: { defaultPath?: string; filters?: Array<{ name: string; extensions: string[] }> }) => Promise<{ canceled: boolean; filePath?: string }>;
        open: (options: { properties?: string[]; filters?: Array<{ name: string; extensions: string[] }> }) => Promise<{ canceled: boolean; filePaths: string[] }>;
        message: (options: { type?: string; title?: string; message: string; detail?: string; buttons?: string[]; defaultId?: number; cancelId?: number }) => Promise<{ response: number }>;
      };
      settings?: {
        getMcpEnabled: () => Promise<boolean>;
        setMcpEnabled: (enabled: boolean) => Promise<boolean>;
      };
      onMenuNewProject: (callback: () => void) => () => void;
      onMenuSave: (callback: () => void) => () => void;
      onMenuUndo?: (callback: () => void) => () => void;
      onMenuRedo?: (callback: () => void) => () => void;
      onMenuStorySettings?: (callback: () => void) => () => void;
      onMenuCharacters?: (callback: () => void) => () => void;
      onMenuDebug?: (callback: () => void) => () => void;
      onMenuExport: (callback: () => void) => () => void;
      onMenuAutoArrange: (callback: () => void) => () => void;
      onMcpSettingChanged?: (callback: (enabled: boolean) => void) => () => void;
      onProjectOpen: (callback: (path: string) => void) => () => void;
      /** Collects a file double-clicked before the listener existed (cold start). */
      getPendingProjectOpen?: () => Promise<string | null>;
      setCurrentProject?: (info: { projectId: string | null; directoryPath?: string | null; name?: string }) => void;
      onProjectSaveAs: (callback: (path: string) => void) => () => void;
      onProjectOpenFolder?: (callback: (path: string) => void) => () => void;
      onProjectSaveAsFolder?: (callback: (path: string) => void) => () => void;
      onMenuRevealProject?: (callback: () => void) => () => void;
      onStoryInject?: (callback: (data: any) => void) => () => void;
      onVCSTrackVersions?: (callback: () => void) => () => void;
      onVCSCommit?: (callback: () => void) => () => void;
      onVCSPush?: (callback: () => void) => () => void;
      onVCSPull?: (callback: () => void) => () => void;
      onVCSStash?: (callback: () => void) => () => void;
      onVCSStashPop?: (callback: () => void) => () => void;
      onVCSTogglePanel?: (callback: () => void) => () => void;
      onVCSRefresh?: (callback: () => void) => () => void;
      onMenuCloneRepo?: (callback: () => void) => () => void;
      onMenuNewGitHubProject?: (callback: () => void) => () => void;
      isElectron: boolean;
    };
  }
}

// Helper to check if running in Electron
const isElectron = () => typeof window !== 'undefined' && !!window.electronAPI?.isElectron;

// Check if we're in the preview window route
const isPreviewWindowRoute = () => typeof window !== 'undefined' && window.location.hash === '#/preview-window';

// Check if we're in the debug window route (pop-out Debug Tools)
const isDebugWindowRoute = () => typeof window !== 'undefined' && window.location.hash === '#/debug-window';

// Check if we're in the Ideator window route (pop-out ideation tool).
// Uses startsWith because the hash may carry a ?title=… query string.
const isIdeatorWindowRoute = () =>
  typeof window !== 'undefined' && window.location.hash.startsWith('#/ideator-window');

// Check if we're in the Co-Designer window route (pop-out design-phase
// collaborator working on the OPEN story).
const isCoDesignerWindowRoute = () =>
  typeof window !== 'undefined' && window.location.hash.startsWith('#/co-designer-window');

// Check if we're in the Start Window route — the Electron app's
// launch screen, also reachable in web for visual dev / verification.
const isStartWindowRoute = () =>
  typeof window !== 'undefined' && window.location.hash.startsWith('#/start-window');

// Refs to hold current state for sync operations (avoids stale closures)
// These are updated on every render and provide immediate access to current values

/**
 * Apply project-level AI settings as localStorage defaults when no local config exists.
 * This lets collaborators inherit provider/model preferences from the project without
 * sharing API keys (which must always be supplied individually).
 */
function applyProjectAIDefaults(globalSettings: any): void {
  if (!globalSettings?.ai) return;
  if (getSavedAIConfig()?.apiKey) return; // User already has their own config with a key
  const ai = globalSettings.ai;
  try {
    const { config, dropped, automatic } = reconcileLegacyMaxTokens({
      provider: ai.provider || 'openai',
      apiKey: '',
      model: ai.model,
      baseUrl: ai.baseUrl,
      maxTokens: ai.maxTokens,
      maxTokensUserSet: ai.maxTokensUserSet,
      reasoningEffort: ai.reasoningEffort,
      providerType: ai.providerType,
    });
    if (dropped !== undefined) {
      console.warn(`[App] Project AI defaults carried a legacy Max Tokens ${dropped} (automatic is ${automatic}); ignored.`);
    }
    machineStorage.setItem('asaps_ai_config', JSON.stringify(config));
    console.log('[App] Applied project-level AI defaults:', ai.providerType || ai.provider);
  } catch { /* ignore localStorage errors */ }
}

/**
 * Load assets directly from a directory project's manifest + filesystem.
 * Bypasses IndexedDB entirely — used when IndexedDB is unavailable (e.g. Windows Electron).
 */
async function loadAssetsFromDirectory(dirPath: string): Promise<Asset[]> {
  const api = (window as any).electronAPI;
  if (!api?.fs) return [];

  const sep = dirPath.includes('\\') ? '\\' : '/';
  const manifestPath = [dirPath, 'assets', '_manifest.json'].join(sep);

  try {
    const exists = await api.fs.exists(manifestPath);
    if (!exists) {
      console.log('[App] No asset manifest found at', manifestPath);
      return [];
    }

    const raw = await api.fs.readFile(manifestPath);
    const text = typeof raw === 'string' ? raw : new TextDecoder().decode(raw);
    const manifest = JSON.parse(text);
    const assets: Asset[] = [];

    for (const [assetId, entry] of Object.entries(manifest.assets || {})) {
      const e = entry as any;
      const assetPath = [dirPath, 'assets', e.folder, e.filename].join(sep);
      try {
        const fileExists = await api.fs.exists(assetPath);
        if (!fileExists) {
          console.warn('[App] Asset file not found:', assetPath);
          continue;
        }
        const buffer = await api.fs.readFile(assetPath);
        const blob = new Blob([buffer], { type: e.mimeType });
        const url = URL.createObjectURL(blob);
        assets.push({
          id: assetId,
          name: e.filename,
          type: e.mimeType?.startsWith('image/') ? 'image' :
                e.mimeType?.startsWith('audio/') ? 'audio' :
                e.mimeType?.startsWith('video/') ? 'video' :
                e.mimeType?.includes('font') ? 'font' : 'image',
          subType: e.metadata?.subType,
          url,
          size: e.size || blob.size,
          uploadedAt: e.uploadedAt ? new Date(e.uploadedAt) : new Date(),
        });
      } catch (fileErr) {
        console.warn('[App] Failed to load asset file:', assetPath, fileErr);
      }
    }

    console.log('[App] Loaded', assets.length, 'assets directly from directory');
    return assets;
  } catch (err) {
    console.error('[App] Failed to load directory assets:', err);
    return [];
  }
}

/** A beat as the project stores it (getSerializedStoryData, story merge). */
function serializeBeatForStory(beat: Beat): any {
  if (beat.type === 'panorama') {
    const params = beat.getParameters?.() || {};
    console.log(`[getSerializedStoryData] Panorama beat "${beat.id}" hotspots:`, params.hotspots?.length ?? 0, params.hotspots);
  }
  return {
    id: beat.id,
    name: beat.name,
    type: beat.type,
    x: beat.x,
    y: beat.y,
    cluster: beat.cluster,
    node: beat.node,
    transition: beat.transition,
    sound: beat.sound,
    defaultTarget: beat.defaultTarget,
    defaultTargetDelay: beat.defaultTargetDelay,
    showTimer: beat.showTimer,
    notes: beat.notes,
    speaker: beat.speaker,
    showSpeaker: beat.showSpeaker,
    timeDisplayMode: beat.timeDisplayMode,
    timeDisplayText: beat.timeDisplayText,
    overrideCountdownMeter: beat.overrideCountdownMeter,
    explainHuds: (beat as any).explainHuds,
    // Base-class display settings the subclasses' getParameters don't know:
    // without them the Preview Window and exports lost a beat's background
    // fit and text-box border.
    ...(beat.spatialFit ? { spatialFit: beat.spatialFit } : {}),
    ...(beat.textBoxBorder ? { textBoxBorder: beat.textBoxBorder } : {}),
    ...((beat as any).look ? { look: (beat as any).look } : {}),
    parameters: beat.getParameters?.() || {},
    connections: beat.connections?.map(conn => ({
      targetId: conn.targetId,
      label: conn.label,
      condition: conn.condition,
      // Link effects (e.g. on an infoText's Continue) — dropped here, the
      // Preview Window and exports never applied them.
      ...(conn.effects?.length ? { effects: conn.effects } : {}),
    })) || [],
    locations: beat.locations ? Array.from(beat.locations.values()) : [],
    animations: beat.animations || [],
    // State requirements — preserved so the Preview Window and pop-out Debug
    // window honour them (runtime gate + analyzer reachability).
    ...((beat as any).requires && (beat as any).requires.length > 0
      ? { requires: (beat as any).requires }
      : {}),
    ...((beat as any).requiresMode && (beat as any).requiresMode !== 'all'
      ? { requiresMode: (beat as any).requiresMode }
      : {}),
  };
}

function App() {
  // If we're in the preview window route, render the standalone preview
  if (isPreviewWindowRoute()) {
    return <PreviewWindow />;
  }

  // Pop-out debug tools window
  if (isDebugWindowRoute()) {
    return <DebugWindow />;
  }

  // Pop-out Ideator ideation window
  if (isIdeatorWindowRoute()) {
    return <IdeatorWindow />;
  }

  // Pop-out Co-Designer window (design-phase work on the open story)
  if (isCoDesignerWindowRoute()) {
    return <CoDesignerWindow />;
  }

  // Electron start window — launches first in Electron, picks
  // route into the editor window with intent params. Reachable
  // in web at /#/start-window for dev-time visual verification.
  if (isStartWindowRoute()) {
    return <StartWindow />;
  }

  const { state, actions, initializeStory } = useStoryBuilder();

  // Stable mutations ref for the command system — always points to current actions
  // so undo/redo callbacks never close over stale state
  const stableMutations = useRef<BeatStateMutations>({
    addBeat: () => {},
    updateBeat: () => {},
    deleteBeat: () => {},
    moveBeat: () => {},
  });
  stableMutations.current = {
    addBeat: (beat) => actions.addExistingBeat(beat),
    updateBeat: (id, updates) => actions.updateBeat(id, updates as Partial<Beat>),
    deleteBeat: (id) => {
      actions.deleteBeat(id);
      translationActionsRef.current?.removeBeatTranslations(id);
    },
    moveBeat: (id, pos) => actions.moveBeat(id, pos),
    moveBeatInContainer: (id, clusterId, x, y) => actions.moveBeatInContainer?.(id, clusterId, x, y),
    resizeCluster: (id, w, h) => actions.resizeCluster?.(id, w, h),
    moveBeatToCluster: (id, clusterId) => actions.moveBeatToCluster(id, clusterId),
    removeBeatFromCluster: (id) => actions.removeBeatFromCluster(id),
    replaceBeat: (beat) => {
      // A fresh version number: the Inspector and the flowchart re-read a
      // beat when it changes (same id, so they'd keep the old instance's data).
      (beat as any)._version = ((beat as any)._version || 0) + 1;
      actions.replaceBeat(beat);
      // The Inspector and the flowchart follow the new instance.
      setSelectedBeat((sel) => (sel?.id === beat.id ? beat : sel));
    },
  };

  const [selectedBeat, setSelectedBeat] = useState<Beat | null>(null);
  // App Preferences ▸ Show AI features.
  const aiOn = useAIFeatures();
  const [beatRefreshKey, setBeatRefreshKey] = useState(0); // Increments to force visual editor refresh
  const [selectedCluster, setSelectedCluster] = useState<Cluster | null>(null);
  // Panels the author folded away stay folded (class feedback, 2026-10-29:
  // "the window displaying the beats took up at most 1/4 of my screen").
  const [paletteCollapsed, setPaletteCollapsed] = usePersistedState('asaps_ui_palette_collapsed', false);
  const [sidebarCollapsed, setSidebarCollapsed] = usePersistedState('asaps_ui_sidebar_collapsed', false);
  const [showCharacterManager, setShowCharacterManager] = useState(false);
  const [showStoryData, setShowStoryData] = useState(false);
  // First-run welcome over the starter story; "Got it" is remembered on this computer.
  const [welcomeSeen, setWelcomeSeen] = usePersistedState<boolean>('asaps_welcome_seen', false);
  const characterSelectionCallbackRef = useRef<((character: Character) => void) | null>(null);
  const [showAssetManager, setShowAssetManager] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [showShortcutsModal, setShowShortcutsModal] = useState(false);
  const [showSaveProjectDialog, setShowSaveProjectDialog] = useState(false);
  const [pendingAction, setPendingAction] = useState<string>('');
  // Set after "Discard" so the Header carries on with what the author asked for.
  const [resumeHeaderAction, setResumeHeaderAction] = useState<{ action: 'newProject' | 'projectLibrary'; seq: number } | null>(null);
  const [showDebugPanel, setShowDebugPanel] = useState(false);
  // Find & Change (B10): ONE bulk-edit surface. `null` = closed; otherwise
  // the active tab. ⌘F lands on Find, ⌘⇧F on Change with AI.
  const [findChange, setFindChange] = useState<null | 'find' | 'change'>(null);
  const [highlightedBeatIds, setHighlightedBeatIds] = useState<string[]>([]);
  // Beats visited by the Preview Window (live trace, shown as red highlight on the flowchart).
  /**
   * What the validator found in the last imported story, kept so it can be
   * shown. It used to go to console.warn and nothing else, which is how a
   * generated story with three dead links passed a verification round — the
   * diagnosis existed, in a place nobody looks.
   */
  const [importIssues, setImportIssues] = useState<{
    brokenTargets: BrokenTarget[];
    otherErrors: string[];
    /** Beat ids of the imported story — the banner is scoped to them, not
     *  cleared by lifecycle events. See importIssuesVisible. */
    beatIds: string[];
    /** Deterministic fix proposals (generation review), still open. */
    proposals?: FixProposal[];
    /** Open findings without a deterministic proposal — the "Ask AI" candidates. */
    findings?: GenerationFinding[];
    /** Where the breakage came from (see ImportIssuesBanner). */
    context?: 'import' | 'edit';
  } | null>(null);
  /** One "Ask AI for a fix" in flight or answered, at most. */
  const [aiFix, setAiFix] = useState<AIFixState | null>(null);
  const aiFixAbortRef = useRef<AbortController | null>(null);
  /**
   * Generation review record: the story as the AI handed it over, the typed
   * findings, the proposals and their status. Ref + state: the ref is what
   * syncProjectData persists (generation/review.json on disk), the state is
   * what re-renders. Loaded back from the project; dismissed reviews stay quiet.
   */
  const generationReviewRef = useRef<GenerationReview | null>(null);
  const [, setGenerationReviewTick] = useState(0);
  /** AI edits ledger (see types/aiEdits.ts): ref persists, tick re-renders the header count. */
  const aiEditsRef = useRef<AIEditLedger | null>(null);
  const storyLogicRef = useRef<StoryLogicStore | null>(null);
  const [, setAiEditsTick] = useState(0);
  /**
   * AI conversations that belong to this project (see utils/projectSessions):
   * the Ideator session that produced it, and every Co-Designer session about
   * it. Mirrored from the pop-outs' per-machine stores, persisted with the
   * project, merged back into the local stores on open.
   */
  const ideatorSessionsRef = useRef<IdeatorSessionRecord[]>([]);
  const coDesignerSessionsRef = useRef<CoDesignerSession[]>([]);
  const setGenerationReview = useCallback((review: GenerationReview | null) => {
    generationReviewRef.current = review;
    setGenerationReviewTick(t => t + 1);
  }, []);
  /**
   * Run the story validator and put anything it found where the author can
   * see it. Shared because there are two import paths — the in-app generator
   * and the MCP/WebSocket inject — and only one of them validated at all. A
   * story injected from Claude Desktop went in completely unchecked, which is
   * how a probe with a link to a non-existent beat imported in silence.
   */
  const reportImportValidation = useCallback((story: any, findings?: GenerationFinding[]) => {
    const validation = validateAIStory(story);
    console.log('[App] AI Story Validation:\n' + formatValidationResult(validation));
    // Typed findings + deterministic proposals (generation review). The
    // generator's validator attaches them; an MCP-injected or reloaded story
    // gets them analysed here. Flow-level findings (links, reachability,
    // counter gates) render as proposals or typed rows, so the generator's
    // prose versions of the same things are dropped; what remains of its
    // string errors is schema-level (unknown beat types / params).
    const typed: GenerationFinding[] = findings ?? story?.generationIssues?.findings ?? analyzeStoryFindings(story);
    const proposals = proposeFixes(typed, story);
    const proposedFindingIds = new Set(proposals.map(p => p.findingId));
    const generationErrors: string[] = (story?.generationIssues?.errors ?? [])
      .filter((m: unknown): m is string => typeof m === 'string' && !/non-existent beat|unreachable beat|never runs|cannot satisfy/i.test(m));
    // Settings the generator wrote that the beat type doesn't have are
    // dropped on import. That used to be a console-only warning — and was how
    // a time gate silently lost its deadline. Say it in the banner.
    generationErrors.push(...describeIgnoredParameters(story));
    const unproposed = typed.filter(f => !proposedFindingIds.has(f.id));
    if (validation.valid && generationErrors.length === 0 && proposals.length === 0 && unproposed.length === 0) {
      setImportIssues(null);
      return;
    }
    generationErrors.forEach(m => console.warn('[App] generator validation:', m));
    validation.errors.forEach(e => console.warn('[App] validation:', e.message));
    validation.warnings.forEach(w => console.warn('[App] validation warning:', w.message));
    const nameOf = (id: string) =>
      (story.beats || []).find((b: any) => b.id === id)?.name as string | undefined;
    const brokenTargets = validation.errors
      .filter(e => e.category === 'missing_beat' && e.beatId && e.targetId)
      .map(e => ({ sourceBeatId: e.beatId!, sourceBeatName: nameOf(e.beatId!), target: e.targetId! }));
    const otherErrors = [
      ...validation.errors.filter(e => e.category !== 'missing_beat').map(e => e.message),
      ...generationErrors,
    ];
    const beatIds = (story.beats || []).map((b: any) => b.id).filter(Boolean);
    setAiFix(null);
    setImportIssues(
      brokenTargets.length || otherErrors.length || proposals.length || unproposed.length
        ? { brokenTargets, otherErrors, beatIds, proposals, findings: unproposed }
        : null,
    );
  }, []);

  /**
   * Generation review on project load: restore the record; if the author has
   * not dismissed it and findings are still open, re-analyse the story as it
   * stands now (fixes made since count) and show what remains. Called from
   * BOTH load branches of the project effect.
   */
  const restoreGenerationReviewFrom = useCallback((project: any) => {
    const review: GenerationReview | null = project?.generationReview ?? null;
    generationReviewRef.current = review;
    setGenerationReviewTick(t => t + 1);
    aiEditsRef.current = project?.aiEdits ?? null;
    storyLogicRef.current = project?.storyLogic ?? null;
    debugWindowManager.setStoryLogic(storyLogicRef.current);
    setAiEditsTick(t => t + 1);
    ideatorSessionsRef.current = Array.isArray(project?.ideatorSessions) ? project.ideatorSessions : [];
    coDesignerSessionsRef.current = Array.isArray(project?.coDesignerSessions) ? project.coDesignerSessions : [];
    // Merge with this machine's stores: newer project copies land locally (so
    // the pop-outs' Sessions panels show them here too); Co-Designer sessions
    // this machine already holds about the project join the project copy.
    void (async () => {
      try {
        for (const s of sessionsNewerThan(await listIdeatorSessions(), ideatorSessionsRef.current)) {
          await saveIdeatorSession({ ...s, projectId: s.projectId ?? project?.id } as any);
        }
        if (project?.id) {
          const local = await listCoDesignerSessions(project.id);
          for (const s of sessionsNewerThan(local, coDesignerSessionsRef.current)) await saveCoDesignerSession(s);
          coDesignerSessionsRef.current = mergeSessions(coDesignerSessionsRef.current, local);
        }
      } catch (err) {
        console.warn('[App] Session merge with local stores failed:', err);
      }
    })();
    console.log('[App] Generation review on load:', review ? `${openFindings(review).length} open finding(s), dismissed=${!!review.dismissedAt}` : 'none');
    // Re-analyse whenever the author has not dismissed the review: status is
    // bookkeeping, the story as it stands is the truth (an 'applied' fix that
    // did not take must show again, not hide behind its status).
    if (!review || review.dismissedAt) return;
    const storyData: any = project.story;
    const rawBeats: any[] | undefined = Array.isArray(storyData?.beats)
      ? storyData.beats
      : (typeof storyData?.getAllBeats === 'function' ? storyData.getAllBeats() : undefined);
    if (!rawBeats?.length) return;
    const beats = rawBeats.map((b: any) => (typeof b?.toJSON === 'function' ? b.toJSON() : b));
    reportImportValidation({ beats, variables: project.globalSettings?.variables, roles: (project.globalSettings as any)?.roles, characters: storyData?.characters ?? storyData?.getCharacters?.(), globalSettings: project.globalSettings });
  }, [reportImportValidation]);

  /**
   * Surface beats that were DROPPED while loading a project — a beat whose
   * constructor threw is skipped by deserializeBeats, and until now the only
   * trace was a console.error. The story then loaded one beat short and the
   * author met the loss at runtime as "Beat not found". (The case that proved
   * it: an aiConversation whose `directions` was authored as prose instead of
   * an array — `.map is not a function` in the constructor, 7 of 8 beats.)
   *
   * A dropped beat also strands every link that pointed at it, so those links
   * become the banner's BrokenTarget rows and ⚠ marks via the same storyLinks
   * walk the validators use — plus one line per drop saying WHY it is missing.
   */
  const reportDroppedBeats = useCallback((
    dropped: Array<{ id: string; name?: string; type?: string; error: string }>,
    serializedBeats: any[],
    loadedBeats: ReadonlyArray<{ id: string }>,
  ) => {
    if (!dropped.length) return;
    const droppedIds = new Set(dropped.map((d) => d.id));
    const nameOf = (id: string) =>
      serializedBeats.find((b: any) => b?.id === id)?.name as string | undefined;
    const brokenTargets = dedupeLinks(storyLinksOf({ beats: serializedBeats }))
      .filter((l) => droppedIds.has(l.target))
      .map((l) => ({ sourceBeatId: l.source, sourceBeatName: nameOf(l.source), target: l.target }));
    const otherErrors = dropped.map((d) =>
      `Beat "${d.name || d.id}" (${d.type || 'unknown type'}) could not be loaded and was skipped — ${d.error}`);
    setImportIssues({
      brokenTargets,
      otherErrors,
      beatIds: loadedBeats.map((b) => b.id),
    });
  }, []);

  /**
   * Deleting a beat scrubs the top-level connections array but never the
   * targets stored inside OTHER beats' parameters (choices, dialog nodes,
   * true/false targets) — those dangle silently, and until now the banner's
   * only feeders were the two import paths. Recompute after every delete so
   * the breakage surfaces the moment it happens, through the same banner and
   * ⚠ marks. Import-time prose (otherErrors) is preserved; link rows are
   * always freshly derived from the story as it stands.
   */
  const reportBrokenLinksAfterDelete = useCallback((remaining: ReadonlyArray<any>) => {
    const ids = new Set(remaining.map((b) => b.id));
    const serialized = remaining.map((b: any) => (typeof b.toJSON === 'function' ? b.toJSON() : b));
    const brokenTargets = dedupeLinks(storyLinksOf({ beats: serialized }))
      .filter((l) => !ids.has(l.target))
      .map((l) => ({
        sourceBeatId: l.source,
        sourceBeatName: remaining.find((b) => b.id === l.source)?.name as string | undefined,
        target: l.target,
      }));
    setImportIssues(prev => {
      if (brokenTargets.length) {
        return { brokenTargets, otherErrors: prev?.otherErrors ?? [], beatIds: remaining.map((b) => b.id), context: 'edit' as const };
      }
      return prev && prev.otherErrors.length ? { ...prev, brokenTargets: [] } : null;
    });
  }, []);

  /** beatId → the missing target, for the ⚠ marks in the graph. Rows whose
   *  target exists again (undo, re-import, manual fix) drop out on their own. */
  const brokenTargetsByBeatId = useMemo(() => {
    const existing = new Set(state.beats.map(b => b.id));
    const m: Record<string, string> = {};
    for (const b of importIssues?.brokenTargets || []) {
      if (!existing.has(b.target)) m[b.sourceBeatId] = b.target;
    }
    return Object.keys(m).length ? m : undefined;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [importIssues, state.beats]);

  const [pwVisitedBeatIds, setPwVisitedBeatIds] = useState<string[]>([]);
  // The beat currently executing in the Preview Window — painted more
  // prominently on the flowchart than past-visited beats.
  const [pwCurrentBeatId, setPwCurrentBeatId] = useState<string | null>(null);
  const [previewWindowOpen, setPreviewWindowOpen] = useState(false);
  const [triggerNewProject, setTriggerNewProject] = useState(0);
  const [missingAssetsInfo, setMissingAssetsInfo] = useState<{ missing: import('@asaps/core').AssetManifestEntry[]; path: string } | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  /** Latest zip-import handler for effects that mount before it exists
   *  (the Electron menu listeners' unzipped-export fallback). */
  const handleImportZipFileRef = useRef<((file: File, options?: { newName?: string }) => Promise<void>) | null>(null);
  // Desktop: open an .asaps by path (set up with the Electron menu listeners).
  const openProjectPathRef = useRef<((path: string) => void) | null>(null);

  // Cluster naming modal state (replaces prompt() for Electron compatibility)
  const [showClusterNameModal, setShowClusterNameModal] = useState(false);
  const [clusterNameDefault, setClusterNameDefault] = useState('');

  // Import conflict modal state (replaces prompt() for Electron compatibility)
  const [showImportConflictModal, setShowImportConflictModal] = useState(false);
  const [importConflictDefault, setImportConflictDefault] = useState('');
  const [importConflictLabel, setImportConflictLabel] = useState('');
  const importConflictResolverRef = useRef<((value: string | null) => void) | null>(null);

  // AI Debug hook - automatically runs after AI story generation
  const {
    result: aiDebugResult,
    showModal: showAIDebugModal,
    runDebug: runAIDebug,
    closeModal: closeAIDebugModal,
  } = useAIDebug({ checkUI: true, checkConsole: true, delay: 1500 });

  // Command manager callback - see below for useCommandManager call after handlers are defined

  // Import ASML dialog state
  const [showImportAsmlDialog, setShowImportAsmlDialog] = useState(false);
  const [importAsmlContent, setImportAsmlContent] = useState('');
  const [importAsmlManifest, setImportAsmlManifest] = useState<AssetManifest | null>(null);

  // Merge DialogTrees modal state
  const [showMergeDialogTrees, setShowMergeDialogTrees] = useState(false);

  // HTML Export dialog state
  const [showHtmlExportDialog, setShowHtmlExportDialog] = useState(false);

  // Import Twine dialog state
  const [showImportTwineDialog, setShowImportTwineDialog] = useState(false);
  const [showMergeDialog, setShowMergeDialog] = useState(false);
  const [showUpdateFromCopy, setShowUpdateFromCopy] = useState(false);
  const [showDeletedBeats, setShowDeletedBeats] = useState(false);

  // VCS Panel state
  const [vcsPanelOpen, setVcsPanelOpen] = useState(false);
  const [diffViewerFile, setDiffViewerFile] = useState<string | null>(null);
  const [showGitInitDialog, setShowGitInitDialog] = useState(false);
  const [showCloneRepoDialog, setShowCloneRepoDialog] = useState(false);
  const [showNewGitHubProjectDialog, setShowNewGitHubProjectDialog] = useState(false);

  // Bulk-relink dialog state — fires when CharacterManager creates a character
  // via the "Define '<name>' as a Character" prefill flow, and there are
  // existing free-text references to that name elsewhere in the project.
  const [bulkRelink, setBulkRelink] = useState<{
    character: { id: string; name?: string; displayName?: string };
    matches: import('./components/characters/relinkReferences').ReferenceMatch[];
    /** Set when the prompt follows a rename: the label the character had before. */
    renamedFrom?: string;
  } | null>(null);

  // Translation state
  const translationState = useTranslationState();
  const translationActions = useTranslationActions();
  const translationStateRef = useRef(translationState);
  /** Project whose stored translations reached the editor (see the save path). */
  const translationsLoadedForRef = useRef<string | null>(null);
  translationStateRef.current = translationState;
  const translationActionsRef = useRef(translationActions);
  translationActionsRef.current = translationActions;

  // Keep the TranslationProvider's source language in sync with the project
  // setting (globalSettings.translation.sourceLanguage). The provider mounts
  // above the App in main.tsx, so it can't read globalSettings itself.
  // (Effect lives below globalSettings' declaration; see the useEffect near it.)

  // Asset and character state
  const [assets, setAssets] = useState<Asset[]>([]);
  // The Debug window names beats using a sound or picture not in this list.
  const debugAssetIds = useMemo(() => assets.map((a) => a.id), [assets]);
  /** The project whose assets have finished loading (the theme copy waits for it). */
  const [assetsLoadedFor, setAssetsLoadedFor] = useState<string | null>(null);
  const [characters, setCharacters] = useState<Character[]>([]);
  // AI "Develop character" helper dialog. Non-null = open. Sessions carry
  // their seed + accept callback, so both entry points (beat inspector,
  // Character Manager) share this single instance.
  const [developCharSession, setDevelopCharSession] = useState<CharacterDevelopmentSession | null>(null);
  // Step 5 — project-level emotion palette. Defaults to Ekman 6 + pride /
  // shame / interest until the project explicitly overrides it. Persisted
  // through the project's story payload (see updateStory() callsites).
  const [emotionPalette, setEmotionPalette] = useState<EmotionDefinition[]>(
    () => DEFAULT_EMOTION_PALETTE.map((e) => ({ ...e })),
  );
  // Step 6 — project-level trait → emotion modulation table. Drives how
  // each character's traits scale incoming emotion deltas. Persisted with
  // the rest of the project's story payload.
  const [traitModulations, setTraitModulations] = useState<TraitEmotionWeight[]>(
    () => DEFAULT_TRAIT_MODULATIONS.map((m) => ({ ...m })),
  );

  // Theme state - track current theme ID for asset loading
  const [currentThemeId, setCurrentThemeId] = useState<string | undefined>(undefined);

  // Theme management hook - provides theme assets (fonts, graphics)
  const { loadThemeAssets, themeAssets: libraryThemeAssets } = useThemes(currentThemeId);

  // Load theme assets when theme changes
  useEffect(() => {
    console.log('[App] Theme effect triggered - currentThemeId:', currentThemeId);
    if (currentThemeId) {
      console.log('[App] Loading theme assets for:', currentThemeId);
      loadThemeAssets(currentThemeId).then(assets => {
        console.log('[App] Theme assets loaded:', {
          hasAssets: !!assets,
          buttonNormal: !!assets?.buttonNormal,
          buttonHover: !!assets?.buttonHover,
          textboxFrame: !!assets?.textboxFrame,
        });
      });
    }
  }, [currentThemeId, loadThemeAssets]);

  // Save theme ID to project when it changes (accessed after useProject hook is called)
  const currentThemeIdRef = useRef<string | undefined>(currentThemeId);
  currentThemeIdRef.current = currentThemeId;

  // CRITICAL: Refs to hold current state values for sync operations
  // These avoid stale closures when syncProjectData is called inside setTimeout
  const beatsRef = useRef<Beat[]>(state.beats);
  const connectionsRef = useRef(state.connections);
  const titleRef = useRef(state.title);
  const authorRef = useRef(state.author);
  const charactersRef = useRef<Character[]>(characters);
  const emotionPaletteRef = useRef<EmotionDefinition[]>(emotionPalette);
  const traitModulationsRef = useRef<TraitEmotionWeight[]>(traitModulations);
  const clustersRef = useRef<Cluster[]>(state.clusters || []);
  const containerBeatPositionsRef = useRef<ContainerBeatPosition[]>(state.containerBeatPositions || []);
  const assetsRef = useRef<Asset[]>(assets);
  const globalSettingsRef = useRef<GlobalSettings | null>(null);

  // Update refs on every render to ensure they always have current values
  useEffect(() => {
    beatsRef.current = state.beats;
    connectionsRef.current = state.connections;
    titleRef.current = state.title;
    authorRef.current = state.author;
    clustersRef.current = state.clusters || [];
    containerBeatPositionsRef.current = state.containerBeatPositions || [];
  }, [state.beats, state.connections, state.title, state.author, state.clusters, state.containerBeatPositions]);

  useEffect(() => {
    charactersRef.current = characters;
  }, [characters]);

  useEffect(() => {
    emotionPaletteRef.current = emotionPalette;
  }, [emotionPalette]);

  useEffect(() => {
    traitModulationsRef.current = traitModulations;
  }, [traitModulations]);

  // Preload custom fonts when assets change
  useEffect(() => {
    preloadFonts(assets);
  }, [assets]);

  useEffect(() => {
    assetsRef.current = assets;
  }, [assets]);

  // Keyboard shortcut for search (Ctrl+F)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // ? opens the shortcuts overview (outside text fields)
      if (e.key === '?' && !e.metaKey && !e.ctrlKey) {
        const t = e.target as HTMLElement;
        if (t.tagName !== 'INPUT' && t.tagName !== 'TEXTAREA' && !t.isContentEditable) {
          e.preventDefault();
          setShowShortcutsModal(prev => !prev);
        }
      }
      // ⌃⌘F is macOS fullscreen (Electron's togglefullscreen role); the
      // ctrl||meta test swallowed it and opened Search instead.
      if ((e.ctrlKey || e.metaKey) && !(e.ctrlKey && e.metaKey) && e.key === 'f') {
        e.preventDefault();
        setFindChange(prev => (prev === 'find' ? null : 'find'));
      }
      // Ctrl/Cmd+Shift+F: Toggle Transformations (bulk edit). Was Cmd+Shift+K,
      // which Electron's VCS-Push menu accelerator shadowed — the binding was
      // dead on desktop while two tooltips advertised it.
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'f' || e.key === 'F')) {
        e.preventDefault();
        setFindChange(prev => (prev === 'change' ? null : 'change'));
      }
      };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);


  // Subscribe to preview window state changes
  useEffect(() => {
    const unsubscribe = previewWindowManager.subscribe((windowState: PreviewWindowState) => {
      setPreviewWindowOpen(windowState.isOpen);
    });
    return unsubscribe;
  }, []);

  // Subscribe to visited-beats updates from the preview window to paint the flowchart trace.
  useEffect(() => {
    const unsubscribe = previewWindowManager.subscribeToVisitedBeats(({ visitedBeatIds, currentBeatId }) => {
      setPwVisitedBeatIds(visitedBeatIds);
      setPwCurrentBeatId(currentBeatId);
    });
    return unsubscribe;
  }, []);

  // Keep local debug-panel state in sync with the pop-out debug window state,
  // so closing the pop-out clears the highlight trace in the flowchart.
  useEffect(() => {
    const unsubState = debugWindowManager.subscribe(({ isOpen }) => {
      setShowDebugPanel(isOpen);
      if (!isOpen) setHighlightedBeatIds([]);
    });
    const unsubHighlights = debugWindowManager.subscribeToHighlights(evt => {
      if (evt.kind === 'path') setHighlightedBeatIds(evt.beatIds);
      else if (evt.kind === 'beat') {
        setHighlightedBeatIds([evt.beatId]);
        // Highlight-only turned three good debug reports into wall art: the
        // beat changed colour 3000px off-screen. Selecting it opens the
        // Inspector AND centers the canvas (GraphEditor's selection effect).
        const beat = beatsRef.current.find(b => b.id === evt.beatId);
        if (beat) setSelectedBeat(beat);
      }
      else setHighlightedBeatIds([]);
    });
    return () => {
      unsubState();
      unsubHighlights();
    };
  }, []);


  // Update global settings when story title changes
  useEffect(() => {
    setGlobalSettings(prev => ({
      ...prev,
      debug: prev.debug || { firstbeat: '', showvals: false }
    }));
  }, [state.title, state.author]);

  // DEBUG HELPER: Expose function to load debug story from console
  // Usage: window.loadDebugStory() or window.loadDebugStory('/path/to/debug.json')
  const actionsRef = useRef(actions);
  actionsRef.current = actions;
  useEffect(() => {
    (window as any).loadDebugStory = async (url = '/debug-story.json') => {
      try {
        const response = await fetch(url);
        const debugData = await response.json();

        if (!debugData.story?.beats) {
          console.error('[Debug] No beats found in debug file');
          return;
        }

        const { BeatTypeRegistry } = await import('@asaps/core');
        const registry = BeatTypeRegistry.getInstance();

        const createdBeats = debugData.story.beats.map((beatData: any) => {
          const beat = registry.createBeat(beatData.type, {
            ...beatData,
            parameters: beatData.parameters || {},
            connections: beatData.connections?.map((conn: any) => ({
              targetId: conn.target || conn.targetId,
              label: conn.label,
              condition: conn.condition
            })) || []
          });
          if (beatData.position) {
            beat.x = beatData.position.x;
            beat.y = beatData.position.y;
          }
          return beat;
        });

        const connections: Array<{ id: string; source: string; target: string; label?: string }> = [];
        createdBeats.forEach((beat: any) => {
          const beatConnections = beat.getConnections();
          beatConnections.forEach((conn: any, idx: number) => {
            if (conn.targetId) {
              connections.push({
                id: `${beat.id}-${conn.targetId}-${idx}`,
                source: beat.id,
                target: conn.targetId,
                label: conn.label
              });
            }
          });
        });

        actionsRef.current.loadStoryData({
          title: debugData.story.metadata?.title || debugData.title || 'Debug Story',
          author: debugData.story.metadata?.author || 'Debug',
          beats: createdBeats,
          connections: connections,
          settings: {},
          characters: [],
          clusters: []
        });

        console.log('[Debug] Story loaded:', createdBeats.length, 'beats');
        return { success: true, beatCount: createdBeats.length };
      } catch (error) {
        console.error('[Debug] Failed to load debug story:', error);
        return { success: false, error };
      }
    };

    console.log('[Debug] Debug helper available: window.loadDebugStory()');

    return () => {
      delete (window as any).loadDebugStory;
    };
  }, []);

  // The editor's "Preview as" casting (RolesContext); the Preview Window
  // uses it for roles the story hasn't decided when a run starts.
  const [rolePreviewCasting, setRolePreviewCasting] = useState<Record<string, string>>({});
  useEffect(() => {
    previewWindowManager.sendRolePreview(rolePreviewCasting);
  }, [rolePreviewCasting]);
  const [globalSettings, setGlobalSettings] = useState<GlobalSettings>({
    project: {
      width: 1024,
      height: 768,
      aspectRatio: '4:3',
      scalingMode: 'fit',
      // Phase 1 — new projects default to 'responsive'. Existing
      // projects load with undefined here and are treated as 'fixed'
      // by the load-time normalization (see resolveLayoutMode below
      // / GlobalSettingsAdapter). The author then picks via migrator.
      layoutMode: 'responsive',
    },
    // "Ink & Brass" default theme (v0.9.87): near-black ink stage, warm
    // off-white serif titles, brass pill buttons. Only NEW projects get
    // these — every existing project carries its own full settings copy.
    colors: {
      pcolor: '#d9a441',       // Button/choice background — brass accent
      palpha: 100,             // Button/choice opacity (0-100)
      ptextcolor: '#201607',   // Button text — near-black on brass
      nonpcolor: '#1b1f2b',    // NPC/narrator text box — deep ink slate
      nonpalpha: 93,           // NPC/narrator text box opacity (0-100) — same as textbox.opacity
      nonptextcolor: '#eae7de', // NPC text — warm off-white
      bgColor: '#14161f',      // Ink stage background
      textBoxBorder: '#3d4356' // Hairline slate border
    },
    fonts: {
      titleFont: 'Georgia',
      textFont: 'System',
      btnFont: 'System',
      fontSize: {
        title: 40,
        text: 19,
        button: 16
      }
    },
    textbox: {
      radius: 14,
      buttonRadius: 999,  // Pill buttons (box keeps its own radius)
      padding: 22,
      borderWidth: 1,
      opacity: 93,  // Text box background opacity percentage (0-100)
      position: 'bottom',
      boxVisibility: 'all'
    },
    speakerDisplay: {
      nameStyle: 'label',      // Speaker name above the text box
      namePosition: 'left',
      nameColor: '#d9a441',    // Brass, matching the accent
      graphicPosition: 'off'
    },
    textEffects: {
      animation: 'none',        // No typewriter effect by default
      typewriterSpeed: 15,      // Characters per second (if typewriter enabled)
      fadeInDuration: 200
    },
    hotspots: {
      visible: true,
      labels: true,
      highlightColor: '#ffff00',
      opacity: 30,
      showInPreview: 'visible',
      labelDisplay: 'hover'
    },
    sound: {
      backgroundMusic: '',
      backgroundVolume: 100,
      mute: false
    },
    copyright: {
      notice: '',
      year: new Date().getFullYear().toString(),
      owner: ''
    },
    debug: {
      firstbeat: state.beats[0]?.id || '',
      showvals: false
    }
  });

  // The design canvas the Visual Editor and the Preview Window lay out on.
  // It follows Project Settings → canvas, the size the exported player draws
  // at; it used to be a fixed 1024×768 that ignored the setting.
  const projectSettings = useMemo(() => ({
    width: globalSettings.project?.width || 1024,
    height: globalSettings.project?.height || 768,
    aspectRatio: globalSettings.project?.aspectRatio || '4:3',
    scalingMode: 'contain',
    boxVisibility: 'all' as const,
  }), [globalSettings.project?.width, globalSettings.project?.height, globalSettings.project?.aspectRatio]);

  // Update globalSettingsRef whenever globalSettings changes
  useEffect(() => {
    globalSettingsRef.current = globalSettings;
  }, [globalSettings]);

  // The theme's frame and button pictures as the project keeps them
  // (utils/themeGraphics.ts); the theme library only until they are copied in.
  const themeAssets = useMemo(
    () => themeGraphicUrls(globalSettings, assets) ?? libraryThemeAssets,
    [globalSettings, assets, libraryThemeAssets],
  );

  // Sync the project's source language into the TranslationProvider (it
  // mounts above the App and can't read globalSettings itself). Drives the
  // Header language-selector label and the translation manifest.
  useEffect(() => {
    const lang = (globalSettings as any).translation?.sourceLanguage || 'en';
    translationActionsRef.current?.setSourceLanguage(lang);
  }, [globalSettings]);

  // Persistence hooks
  const { markChanged, saveNow } = useSave();
  const { updateStory, updateGlobalSettings, project: currentProject, load: loadProject, create: createProject, saveCurrent, updateMetadata, discardUntitled, deleteAssetFromDirectory } = useProject();
  const { isUntitledProject, setIsUntitledProject, hasUnsavedChanges, storage, registerSyncCallback, unregisterSyncCallback, pauseAutoSave, resumeAutoSave, flushPendingSave, initialized: storageInitialized, openDirectoryProject, saveAsDirectory, projectFormat, projectPath } = usePersistence();
  const vcs = useVCSStatus();
  const vcsRef = useRef(vcs);
  vcsRef.current = vcs;
  const isUntitledProjectRef = useRef(isUntitledProject);
  isUntitledProjectRef.current = isUntitledProject;
  // Menu-bar bridge for the debug window — the handler is defined later in
  // the file; the early Electron-menu effect calls through this ref.
  const openDebugPanelRef = useRef<() => void>(() => {});
  const currentProjectRef2 = useRef(currentProject);
  currentProjectRef2.current = currentProject;
  const stateTitleRef = useRef(state.title);
  stateTitleRef.current = state.title;
  const projectFormatRef = useRef(projectFormat);
  projectFormatRef.current = projectFormat;
  const projectPathRef = useRef(projectPath);
  projectPathRef.current = projectPath;

  // Electron integration - set up menu event listeners
  useEffect(() => {
    if (!isElectron() || !window.electronAPI) {
      return;
    }

    console.log('[Electron] Setting up menu event listeners');

    // Write a just-imported project as a project folder in `dir` (named
    // after the project, numbered if taken) and open that folder. Written
    // from the stored import, not the editor state, which may still hold
    // the previous project.
    const makeProjectFolderFrom = async (projectId: string, dir: string) => {
      const got = await storage.getProject(projectId);
      if (!got.success || !got.data) throw new Error('The imported project could not be read back.');
      const assetsResult = await storage.getProjectAssets(projectId);
      const api = window.electronAPI!;
      const base = sanitizeFolderName(got.data.name || 'ASAPS project');
      let target = `${dir}/${base}`;
      for (let i = 2; await api.fs.exists(target); i++) target = `${dir}/${base} ${i}`;
      const adapter = new DirectoryAdapter();
      adapter.setProjectPath(target);
      await adapter.saveProject(got.data, assetsResult.success ? assetsResult.data : undefined);
      await openFolderPath(target);
      notify.success(`Made the project folder "${target.split('/').pop()}" next to the file. Commit it with the VCS panel; from now on, open the folder instead of the .asaps file.`);
    };
    openProjectPathRef.current = (path: string) => { void handleProjectOpenPath(path); };

    // Handle opening a project from File menu / double-clicked file
    const handleProjectOpenPath = async (filePath: string) => {
      console.log('[Electron] Opening project:', filePath);
      try {
        const buffer = await window.electronAPI!.fs.readFile(filePath);
        const blob = new Blob([buffer]);
        // Split on both separators — Windows paths use backslashes, and the
        // filename must survive so the .asapst template detection sees it.
        const fileName = filePath.split(/[\\/]/).pop() || 'project.zip';
        const file = new File([blob], fileName, { type: 'application/zip' });

        // An .asaps inside a Git repository: ASAPS works on a copy, and Git
        // cannot merge two people's versions of one zip — whoever pushes
        // last replaces the rest (Birka groups, 2026-10-20). Offer the
        // project folder instead: one file per beat, which Git merges.
        let makeFolderIn: string | null = null;
        if (/\.asaps(\.zip)?$/i.test(fileName)) {
          const fileDir = filePath.replace(/[\\/][^\\/]*$/, '');
          const vcsInfo = await detectVCS(fileDir).catch(() => ({ type: 'none' as const }));
          if (vcsInfo.type === 'git') {
            const wantsFolder = await confirmAction({
              title: 'This file is in a Git repository',
              message: 'ASAPS opens a copy of an .asaps file, so your changes never go back into it — and Git cannot merge two people\'s versions of one .asaps file: whoever pushes last replaces everyone else\'s work.\n\nTo work on it together, make a project folder next to the file. Each beat becomes its own file, so Git merges what everyone did. Commit the folder with the VCS panel, and from then on open the folder (File → Open Project Folder) instead of the .asaps file.',
              confirmLabel: 'Make a project folder',
              cancelLabel: 'Just open a copy',
            });
            if (wantsFolder) makeFolderIn = fileDir;
          }
        }

        // Helper function to handle import with conflict resolution
        const doImport = async (options: { overwrite?: boolean; generateNewId?: boolean; newName?: string } = {}): Promise<void> => {
          // Replacing a project (maybe the open one): no auto-save of what's
          // on screen may land between the import and the reload.
          if (options.overwrite) pauseAutoSave();
          try {
          const result = await importProjectFromZip(file, options);

          if (result.conflict) {
            // Show modal dialog for conflict resolution (Electron compatible)
            const incomingName = result.conflict.incomingProjectName || 'Imported Project';
            const existingName = result.conflict.existingProjectName || 'Unknown';

            const newName = await showImportConflictPrompt(
              `A project with this ID already exists!\n\nExisting: "${existingName}"\nImporting: "${incomingName}"\n\nEnter a new name or type "OVERWRITE" to replace:`,
              incomingName + ' (Copy)'
            );

            if (newName === null) {
              return; // User cancelled
            } else if (newName.toUpperCase() === 'OVERWRITE') {
              return doImport({ overwrite: true });
            } else if (newName.trim()) {
              return doImport({ generateNewId: true, newName: newName.trim() });
            } else {
              notify.warning('Enter a name for the imported project.');
              return;
            }
          }

          if (result.success && result.projectId) {
            if (makeFolderIn) {
              await makeProjectFolderFrom(result.projectId, makeFolderIn);
              return;
            }
            // The open project replaced by the file: load it again (the load
            // effect skips a project it already shows).
            if (result.projectId === currentProjectRef2.current?.id) loadedProjectIdRef.current = null;
            await loadProject(result.projectId);
            console.log('[Electron] Project loaded successfully');
          } else if (result.error) {
            throw new Error(result.error);
          }
          } finally {
            if (options.overwrite) resumeAutoSave();
          }
        };

        await doImport({ generateNewId: false });
      } catch (error) {
        console.error('[Electron] Failed to open project:', error);
        notify.error('Could not open the project.', { detail: errorMessage(error) });
      }
    };

    const unsubscribeOpen = window.electronAPI.onProjectOpen(handleProjectOpenPath);

    // Cold-start handshake: collect a file that was double-clicked before
    // this listener existed (main stashes it and clears the slot on read).
    // Signal-based — asks main once the listener is actually registered.
    window.electronAPI.getPendingProjectOpen?.()
      .then((path) => {
        if (path) handleProjectOpenPath(path);
      })
      .catch(() => {});

    // Menu-bar parity for toolbar workhorses (UX eval §3.4)
    const unsubscribeStorySettings = window.electronAPI.onMenuStorySettings?.(() => {
      setShowSettings(true);
    });
    const unsubscribeCharacters = window.electronAPI.onMenuCharacters?.(() => {
      setShowCharacterManager(true);
    });
    const unsubscribeDebug = window.electronAPI.onMenuDebug?.(() => {
      openDebugPanelRef.current();
    });

    // Handle Save from File menu
    const unsubscribeSave = window.electronAPI.onMenuSave(() => {
      console.log('[Electron] Save requested from menu');
      // ⌘S on an untitled project must open the naming dialog, exactly like
      // the toolbar Save button — saveNow() would throw and the work would
      // stay unsaved with only an error chip to show for it.
      if (isUntitledProjectRef.current || !currentProjectRef2.current) {
        setShowSaveProjectDialog(true);
      } else {
        saveNow();
      }
    });

    // Handle Export from File menu
    const unsubscribeExport = window.electronAPI.onMenuExport(async () => {
      console.log('[Electron] Export requested from menu');
      const proj = currentProjectRef2.current;
      if (proj) {
        try {
          await downloadProjectAsZip(proj.id, proj.name || stateTitleRef.current);
        } catch (error) {
          console.error('[Electron] Export failed:', error);
        }
      }
    });

    // Handle Save As from File menu - saves to internal storage with new name
    const unsubscribeSaveAs = window.electronAPI.onProjectSaveAs(async (filePath: string) => {
      console.log('[Electron] Save As requested:', filePath);
      try {
        // Extract project name from file path (e.g., "/path/to/MyStory.asaps.zip" -> "MyStory")
        const fileName = filePath.split('/').pop() || 'Project';
        const projectName = fileName
          .replace(/\.asaps\.zip$/i, '')
          .replace(/\.zip$/i, '')
          .replace(/\.asapst$/i, '')
          .replace(/\.asaps$/i, '') || 'Project';

        console.log('[Electron] Saving project as:', projectName);

        // Save to internal storage with the new name
        const newProjectId = await saveCurrent(projectName);
        console.log('[Electron] Project saved with new ID:', newProjectId);

        notify.success(`Project saved as "${projectName}".`);
      } catch (error) {
        console.error('[Electron] Save As failed:', error);
        notify.error('Could not save the project.', { detail: errorMessage(error) });
      }
    });

    // Handle New Project from File menu - open New Project dialog instead of silently creating empty
    const unsubscribeNew = window.electronAPI.onMenuNewProject(() => {
      console.log('[Electron] New Project requested from menu');
      setTriggerNewProject(prev => prev + 1);
    });

    // Handle Open Project Folder from File menu (directory format)
    const openFolderPath = async (folderPath: string) => {
      console.log('[Electron] Opening project folder:', folderPath);
      try {
        // Opening ANOTHER folder: save the project being left first, or edits
        // made inside the auto-save window are lost. Reopening the same
        // folder is a reload from disk, which must not be overwritten.
        if (projectPathRef.current !== folderPath) {
          const flushed = await flushPendingSave();
          if (!flushed) console.warn('[Electron] Could not save the current project before opening', folderPath);
        }
        // Pause auto-save so stale in-memory state isn't written to disk
        // before the load effect updates refs from the new project
        pauseAutoSave();
        resumeAutoSaveAfterLoadRef.current = true;
        // Do NOT clear loadedProjectIdRef here — leaving the previous project ID
        // intact lets the load effect detect a project switch and take the
        // "switching" branch, which closes overlay panels and clears assets.
        // Clearing it would force the lighter "REPLACING" branch and cause
        // panels/assets from the previous project to bleed into the new one.
        // But the load effect only runs when the id changes: opening the
        // folder of the project already on screen (or a copy with its id)
        // did nothing. Mark the loaded project as a different one so the
        // folder loads, through that same switching branch.
        const loadedBefore = loadedProjectIdRef.current;
        const folderId = await new DirectoryAdapter().readFolderProjectId(folderPath);
        if (folderId && folderId === loadedBefore) {
          loadedProjectIdRef.current = `reopen:${folderId}`;
        }
        const success = await openDirectoryProject(folderPath);
        if (!success) loadedProjectIdRef.current = loadedBefore;
        if (success) {
          console.log('[Electron] Directory project opened successfully');
          // Initialize VCS tracking for the directory
          if (vcs) {
            await vcs.initialize(folderPath);
          }
        } else if (await window.electronAPI!.fs.exists(`${folderPath}/.asaps/format.json`)) {
          // A project folder that failed to open (e.g. unresolved merge
          // conflicts — PersistenceContext already said why). Never fall
          // back to importing it as a copy: that minted a new project id.
          resumeAutoSaveAfterLoadRef.current = false;
          resumeAutoSave();
        } else {
          // Not directory-format — but it may be an UNZIPPED EXPORT (macOS
          // Safari auto-extracts downloaded .asaps.zip files, leaving a
          // folder with a monolithic project.json + asset subfolders).
          // Re-zip it in memory and run the ordinary import-as-copy.
          try {
            const { collectElectronDirectory, rezipUnzippedProject } = await import('./utils/folderProjectImport');
            const files = await collectElectronDirectory(folderPath);
            const folderName = folderPath.split(/[\\/]/).filter(Boolean).pop() || 'project';
            const rezipped = await rezipUnzippedProject(files, folderName);
            if (rezipped) {
              console.log('[Electron] Folder is an unzipped export — importing as a copy');
              resumeAutoSaveAfterLoadRef.current = false;
              resumeAutoSave();
              await handleImportZipFileRef.current?.(rezipped);
              return;
            }
          } catch (fallbackErr) {
            console.warn('[Electron] Unzipped-export fallback failed:', fallbackErr);
          }
          resumeAutoSaveAfterLoadRef.current = false;
          resumeAutoSave();
          notify.error('Could not open that folder. Make sure it contains an ASAPS project.');
        }
      } catch (error) {
        console.error('[Electron] Failed to open project folder:', error);
        resumeAutoSaveAfterLoadRef.current = false;
        resumeAutoSave();
        notify.error('Could not open the project folder.', { detail: errorMessage(error) });
      }
    };
    const unsubscribeOpenFolder = window.electronAPI.onProjectOpenFolder?.(openFolderPath);

    // Handle Save As Folder from File menu (directory format)
    const unsubscribeSaveAsFolder = window.electronAPI.onProjectSaveAsFolder?.(async (folderPath: string) => {
      console.log('[Electron] Saving project as folder:', folderPath);
      const wasDirectory = projectFormatRef.current === 'directory';
      try {
        const success = await saveAsDirectory(folderPath);
        if (success) {
          console.log('[Electron] Project saved as directory successfully');
          const currentVcs = vcsRef.current;
          if (!wasDirectory && currentVcs) {
            notify.success('Project saved as a folder \u2014 version control is now available.', { detail: folderPath });
          } else {
            notify.success('Project saved to folder.', { detail: folderPath });
          }
          // Initialize VCS tracking for the new directory
          if (currentVcs) {
            await currentVcs.initialize(folderPath);
          }
        } else {
          notify.error('Could not save the project as a folder.');
        }
      } catch (error) {
        console.error('[Electron] Failed to save as folder:', error);
        notify.error('Could not save the project as a folder.', { detail: errorMessage(error) });
      }
    });

    // Cleanup
    // Reveal the active folder project in Finder/Explorer — the hallmark
    // affordance of folder projects. Library-stored projects get an honest
    // explanation instead of a silent no-op.
    const unsubscribeReveal = window.electronAPI.onMenuRevealProject?.(() => {
      const proj = currentProjectRef2.current;
      const dir = proj?.directoryPath;
      if (dir) {
        (window.electronAPI as any).shell?.showItemInFolder?.(dir);
      } else {
        notify.info('This project lives in the app\u2019s own storage, not in a folder yet.', {
          detail: 'Use File \u2192 Save As Folder\u2026 to give it one, or run "Move library to disk" in the Project Browser.',
        });
      }
    });

    return () => {
      unsubscribeOpen();
      unsubscribeSave();
      unsubscribeStorySettings?.();
      unsubscribeCharacters?.();
      unsubscribeDebug?.();
      unsubscribeExport();
      unsubscribeSaveAs();
      unsubscribeNew();
      unsubscribeOpenFolder?.();
      unsubscribeSaveAsFolder?.();
      unsubscribeReveal?.();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadProject, saveNow, saveCurrent, openDirectoryProject, saveAsDirectory]);

  // Auto-initialize VCS when project format changes to directory.
  // IMPORTANT: We depend only on the specific primitive values we check, NOT the
  // entire `vcs` object — that object is recreated on every VCS state change
  // and would cause an infinite re-render loop.
  const vcsInitialized = vcs?.initialized ?? false;
  const vcsCurrentPath = vcs?.projectPath ?? null;
  useEffect(() => {
    // Non-directory project: tear down any existing VCS state.
    if (projectFormat !== 'directory') {
      if (vcsInitialized) vcs?.clear();
      return;
    }
    if (!projectPath || !vcs) return;

    // (Re-)initialize when VCS isn't bound to the current project path yet.
    // This covers both the first-load case AND switching from one directory
    // project to another — without the path comparison, switching from GH
    // project A to GH project B would leave VCS state (origin URL, branch,
    // ahead/behind, history) pointing at A.
    const needsReinit = !vcsInitialized || vcsCurrentPath !== projectPath;
    if (!needsReinit) return;

    if (vcsInitialized && vcsCurrentPath !== projectPath) {
      console.log('[App] VCS path changed', vcsCurrentPath, '->', projectPath, '— clearing before re-init');
      vcs.clear();
    }
    console.log('[App] Auto-initializing VCS for directory project:', projectPath);
    vcs.initialize(projectPath).then(async () => {
      // Opportunistically detect remote URL and persist it
      try {
        const { gitListRemotes } = await import('./vcs/GitAdapter');
        const remotes = await gitListRemotes(projectPath);
        const origin = remotes.find(r => r.name === 'origin');
        if (origin?.url && currentProject && origin.url !== currentProject.vcsRemoteUrl) {
          console.log('[App] Detected VCS remote URL:', origin.url);
          const updatedProject = { ...currentProject, vcsRemoteUrl: origin.url };
          await storage.updateProject(updatedProject);
        }
      } catch (e) {
        // Non-fatal — remote URL detection is best-effort
        console.debug('[App] Could not detect VCS remote URL:', e);
      }
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectFormat, projectPath, vcsInitialized, vcsCurrentPath]);

  // Listen for stale-directory events from PersistenceContext (path no longer exists on reload)
  useEffect(() => {
    const handler = (e: Event) => {
      const dirPath = (e as CustomEvent).detail?.dirPath;
      notify.warning('The project folder could not be found, so the project is back in the app\u2019s own storage. Re-open the folder to restore version control.', {
        detail: dirPath,
        sticky: true,
      });
    };
    window.addEventListener('asaps:stale-directory', handler);
    return () => window.removeEventListener('asaps:stale-directory', handler);
  }, []);

  // Flag: when set, the load effect will resume auto-save after completing.
  // This prevents auto-save from firing between openDirectoryProject and the
  // load effect, which would write pre-reset in-memory state back to disk.
  const resumeAutoSaveAfterLoadRef = useRef(false);
  // Flag: suppresses the post-VCS translation sync after a git reset.
  // The post-VCS event handler normally re-syncs translations after every VCS
  // operation, but after a reset both translations and source come from the same
  // commit, so the sync would produce false stale detections.
  const skipPostVCSSyncRef = useRef(false);

  // Listen for git-reset events — reload the directory project from disk
  // IMPORTANT: openDirectoryProject re-reads files into currentProject, but
  // the load effect (line ~1641) skips reload when project ID hasn't changed.
  // We clear loadedProjectIdRef so the effect sees a "new" project and reloads
  // beats, connections, settings, translations, etc.
  useEffect(() => {
    const handler = async () => {
      if (projectFormat !== 'directory' || !projectPath) return;
      console.log('[App] asaps:git-reset received — reloading project from disk');
      // Pause auto-save so stale in-memory state isn't written to disk
      // before the load effect updates refs from the reset commit
      pauseAutoSave();
      resumeAutoSaveAfterLoadRef.current = true;
      skipPostVCSSyncRef.current = true;
      try {
        // Clear the loaded-project guard so the load effect will re-fire
        loadedProjectIdRef.current = null;
        const success = await openDirectoryProject(projectPath);
        if (!success) {
          resumeAutoSaveAfterLoadRef.current = false;
          resumeAutoSave();
        }
      } catch (e) {
        console.error('[App] Failed to reload project after git reset:', e);
        resumeAutoSaveAfterLoadRef.current = false;
        resumeAutoSave();
      }
    };
    // Same reload serves the external-change notice's "Reload from disk"
    // action (PersistenceContext) — files changed by sync / git / an editor.
    window.addEventListener('asaps:git-reset', handler);
    window.addEventListener('asaps:reloadFromDisk', handler);
    return () => {
      window.removeEventListener('asaps:git-reset', handler);
      window.removeEventListener('asaps:reloadFromDisk', handler);
    };
  }, [projectFormat, projectPath, openDirectoryProject, pauseAutoSave, resumeAutoSave]);

  /**
   * Sync current story state to project before saving
   * This ensures beats, characters, etc. are persisted to the project story
   *
   * CRITICAL: Uses refs (beatsRef, etc.) instead of state values to avoid stale closures.
   * When called inside setTimeout, state values from useCallback closure are stale,
   * but refs always have the current value.
   */
  const syncProjectData = useCallback(() => {
    if (!currentProject) {
      console.log('[App] syncProjectData - No current project, skipping');
      return;
    }

    // CRITICAL: Read from refs to get current values, not stale closure values
    const currentBeats = beatsRef.current;
    const currentConnections = connectionsRef.current;
    const currentTitle = titleRef.current;
    const currentAuthor = authorRef.current;
    const currentCharacters = charactersRef.current;
    const currentClusters = clustersRef.current;
    const currentContainerBeatPositions = containerBeatPositionsRef.current;

    if (currentBeats.length === 0) {
      console.log('[App] syncProjectData - No beats in beatsRef, skipping');
      return;
    }

    // Log detailed beat information
    const beatDetails = currentBeats.map(b => ({
      id: b.id,
      name: b.name || 'unnamed',
      type: b.type,
      x: (b as any).x,
      y: (b as any).y
    }));

    console.log('[App] syncProjectData - Using REFS (not stale closure):', {
      totalBeats: currentBeats.length,
      beats: beatDetails,
      connections: currentConnections.length,
      characters: currentCharacters.length,
      clusters: currentClusters.length,
      title: currentTitle,
      author: currentAuthor
    });

    // CRITICAL: Serialize beats with toJSON() before storing
    // Beat instances have methods that can't be structured-cloned by IndexedDB
    const serializedBeats = currentBeats.map(beat => {
      if (typeof beat.toJSON === 'function') {
        return beat.toJSON();
      }
      return beat;
    });

    const storyData = {
      title: currentTitle,
      author: currentAuthor,
      metadata: {
        title: currentTitle,
        author: currentAuthor,
      },
      beats: serializedBeats,
      characters: currentCharacters,
      connections: currentConnections,
      clusters: currentClusters,
      containerBeatPositions: currentContainerBeatPositions,
      emotionPalette: emotionPaletteRef.current.map((e) => ({ ...e })),
      traitModulations: traitModulationsRef.current.map((m) => ({ ...m })),
    };

    // Debug: Log AI beats specifically
    const aiBeatTypes = ['onlineContent', 'aiCondition', 'aiDialogTree', 'aiSummary'];
    const aiBeats = storyData.beats.filter((b: any) => aiBeatTypes.includes(b.type));
    if (aiBeats.length > 0) {
      console.log('[App] AI beats being saved:', aiBeats.map((b: any) => ({
        id: b.id,
        type: b.type,
        name: b.name,
        hasParameters: !!b.parameters,
        parameterKeys: b.parameters ? Object.keys(b.parameters) : []
      })));
    }

    console.log('[App] storyData being passed to updateStory:', {
      beatsCount: storyData.beats.length,
      beatIds: storyData.beats.map((b: any) => b.id),
      beatTypes: storyData.beats.map((b: any) => b.type)
    });

    // Sync translations from TranslationContext onto the project object
    // BEFORE calling updateStory, so the spread in updateProjectStory preserves them
    // on the new project object it creates via {...projectToUpdate, story: newStory}
    const currentTranslations = translationStateRef.current;
    const projForTranslations = currentProjectRef2.current;
    if (projForTranslations) {
      if (currentTranslations.translations.length > 0) {
        projForTranslations.translations = currentTranslations.translations;
        projForTranslations.translationManifest = currentTranslations.manifest;
      } else if (projForTranslations.translations && translationsLoadedForRef.current === projForTranslations.id) {
        // Translations were cleared — remove from project too. Only once this
        // project's translations actually reached the editor: an empty state
        // after a failed load must not delete what is stored.
        delete projForTranslations.translations;
        delete projForTranslations.translationManifest;
      }
      // Generation review rides with the project (generation/review.json).
      if (generationReviewRef.current) projForTranslations.generationReview = generationReviewRef.current;
      else delete projForTranslations.generationReview;
      if (aiEditsRef.current) projForTranslations.aiEdits = aiEditsRef.current;
      else delete projForTranslations.aiEdits;
      if (storyLogicRef.current) projForTranslations.storyLogic = storyLogicRef.current;
      else delete projForTranslations.storyLogic;
      if (ideatorSessionsRef.current.length) projForTranslations.ideatorSessions = ideatorSessionsRef.current;
      else delete projForTranslations.ideatorSessions;
      if (coDesignerSessionsRef.current.length) projForTranslations.coDesignerSessions = coDesignerSessionsRef.current;
      else delete projForTranslations.coDesignerSessions;
    }

    updateStory(storyData);
    console.log('[App] syncProjectData - updateStory called successfully');

    // Also sync global settings to the project
    const currentGlobalSettings = globalSettingsRef.current;
    if (currentGlobalSettings) {
      updateGlobalSettings(currentGlobalSettings);
      console.log('[App] syncProjectData - updateGlobalSettings called successfully');
    }
  }, [currentProject, updateStory, updateGlobalSettings]);

  /**
   * Register sync callback with PersistenceContext
   * This ensures beats are synced before auto-save
   */
  useEffect(() => {
    console.log('[App] Registering sync callback with PersistenceContext');
    registerSyncCallback(syncProjectData);

    return () => {
      console.log('[App] Unregistering sync callback from PersistenceContext');
      unregisterSyncCallback();
    };
  }, [syncProjectData, registerSyncCallback, unregisterSyncCallback]);

  // Receive intents from the Electron start window when the user
  // picks something with the editor already running (e.g. opened
  // start window via "Browse all projects"). Same fan-out as the
  // boot-intent consumer but applied mid-session — load the picked
  // project directly, or fire the matching window event for the
  // create-path destinations. Web build never sees this IPC.
  useEffect(() => {
    const electronStart = (window as any).electronAPI?.start;
    if (!electronStart?.onApplyIntent) return;
    const unsubscribe = electronStart.onApplyIntent((intent: Record<string, string>) => {
      console.log('[App] start:apply-intent from start window:', intent);
      if (intent.openProject) {
        loadProject(intent.openProject);
      } else if (intent.openStoryGen === '1') {
        window.dispatchEvent(new CustomEvent('asaps:open-story-generator'));
      } else if (intent.openIdeator === '1') {
        window.dispatchEvent(new CustomEvent('asaps:open-ideator'));
      } else if (intent.createEmpty === '1') {
        window.dispatchEvent(new CustomEvent('asaps:open-new-project-dialog'));
      }
    });
    return unsubscribe;
  }, [loadProject]);

  /**
   * Save theme ID to project when it changes
   * This ensures the theme persists when the project is reloaded
   */
  useEffect(() => {
    // Only update if we have a project and the theme has actually changed
    if (currentProject && currentThemeId !== undefined && currentProject.themeId !== currentThemeId) {
      console.log('[App] Saving themeId to project:', currentThemeId);
      updateMetadata({ themeId: currentThemeId });
    }
  }, [currentThemeId, currentProject, updateMetadata]);

  /**
   * WebSocket connection to API server for external story injection
   * This enables Claude Desktop MCP and other external tools to push stories directly
   */
  const handleStoryGeneratedRef = useRef<((story: any) => void) | null>(null);
  const injectionSaveInProgressRef = useRef<boolean>(false);
  const currentInjectionIdRef = useRef<string | null>(null);
  // Track processed injections by server timestamp to prevent duplicates
  // Dependency bundle for applyGeneratedStory — the ONE path that turns an
  // AI-produced story (in-app generator, Ideator, MCP injection) into
  // builder state. Reads refs at call time, so it is never a render behind.
  const makeApplyStoryDeps = useCallback((): ApplyGeneratedStoryDeps => ({
    actions: { createBeat: actions.createBeat, loadStoryData: actions.loadStoryData },
    currentAuthor: state.author,
    getGlobalSettings: () => globalSettingsRef.current ?? globalSettings,
    // Ref AND state: the deferred project save reads the ref before the
    // state→ref effect has run.
    commitGlobalSettings: (next) => { globalSettingsRef.current = next; setGlobalSettings(next); },
    setCharacters,
    reportImportValidation,
    clearTranslations: () => translationActionsRef.current?.clearTranslations(),
    requestClusterArrange: () => { pendingClusterArrangeRef.current = true; },
    // Block the load effect from reloading the previous project when the
    // new beats land in state; the deferred save replaces 'pending' with
    // the new project id (or clears it on failure).
    beforeStateLoad: () => { pendingNewProjectIdRef.current = 'pending'; },
    loadSchema: async () => {
      const validator = getAIValidator();
      await validator.ensureSchemaLoaded();
      return validator.getSchema();
    },
    resolveTheme: async (themeId: string) => {
      const themeService = getThemeService();
      await themeService.initialize();
      await themeService.registerBuiltInThemes(BUILT_IN_THEMES);
      return themeService.getResolvedTheme(themeId);
    },
  }), [actions, state.author, globalSettings, setGlobalSettings, setCharacters, reportImportValidation]);

  const processedInjectionsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    // Store the latest handleStoryGenerated callback in a ref to avoid stale closures
    handleStoryGeneratedRef.current = async (story: any) => {
      // Use server's injectedAt timestamp as deduplication key
      // This ensures the same story isn't processed twice even if received by multiple clients
      const serverInjectionId = story.injectedAt || `fallback_${Date.now()}`;

      // Check if we've already processed this injection
      if (processedInjectionsRef.current.has(serverInjectionId)) {
        console.log('[App] Story already processed (duplicate WebSocket message), skipping. injectedAt:', serverInjectionId);
        return;
      }

      // Mark as processed
      processedInjectionsRef.current.add(serverInjectionId);

      // Clean up old entries after 10 seconds to prevent memory leak
      setTimeout(() => {
        processedInjectionsRef.current.delete(serverInjectionId);
      }, 10000);

      // Generate unique injection ID for tracking within this session
      const injectionId = `injection_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // Set current injection as active (cancels any previous in-flight saves via ID check)
      injectionSaveInProgressRef.current = true;
      currentInjectionIdRef.current = injectionId;

      const storyTitle = story.metadata?.title || 'Injected Story';
      console.log('[App] Received story via WebSocket:', storyTitle, 'injectionId:', injectionId);

      // Pause auto-save so the injected beats are never written into the
      // current project; resumed after the new project exists (below).
      pauseAutoSave();

      // Shared applier for both AI import paths (see applyGeneratedStory).
      // MCP input is raw JSON, so the normalize pipeline runs in here.
      forgetOpenProjectRef.current({ keepSettings: true });
      const applied = await applyGeneratedStory(story, makeApplyStoryDeps(), { fallbackTitle: storyTitle, normalize: true });
      setGenerationReview(createGenerationReview({
        source: 'mcp', title: applied.title, original: applied.original,
        findings: applied.findings, proposals: proposeFixes(applied.findings, story),
      }));

      // NOTE: no markChanged() here — the save below persists immediately and
      // the project must not read as "unsaved" afterwards.

      // Auto-save: Create a new project and save the injected story
      // Use an async IIFE that runs immediately - don't use setTimeout that can be cancelled by HMR
      // The injectionId check protects against duplicate processing
      (async () => {
        // Wait for React state to settle
        await new Promise(resolve => setTimeout(resolve, 300));

        // Check if this injection is still the active one
        if (currentInjectionIdRef.current !== injectionId) {
          console.log('[App] Injection ID mismatch after wait, skipping save. Expected:', injectionId, 'Current:', currentInjectionIdRef.current);
          return;
        }

        try {
          const description = story.metadata?.description || 'Story created via Claude Desktop MCP';

          // Double-check we're still the active injection
          if (currentInjectionIdRef.current !== injectionId) {
            console.log('[App] Injection ID changed during wait, aborting save');
            return;
          }

          console.log('[App] Creating new project for injected story:', storyTitle, 'injectionId:', injectionId);

          // NOTE: pendingNewProjectIdRef was already set to 'pending' before loadStoryData
          // to block the load effect from reloading the old project

          // CRITICAL: Use createProject first to switch to a new IndexedDB project,
          // THEN sync beats. This prevents writing AI beats to the current directory project.
          const newProjectId = await createProject(storyTitle, description, { themeId: applied.themeIdApplied ?? undefined });
          setCurrentThemeId(applied.themeIdApplied ?? undefined);
          console.log('[App] Injected story saved successfully, new project ID:', newProjectId);

          // Phase 3 — AI-generated projects default to responsive layout.
          // The inference in resolveLayoutMode would already classify a
          // beats-without-baked-locations project as 'responsive', but
          // setting the flag explicitly makes the Header badge land
          // green from the first frame and makes the choice durable
          // through any future migration. Write only the layoutMode
          // field; leave other globalSettings (variables wired
          // earlier, AI provider, theme) untouched.
          try {
            const cur = globalSettingsRef.current ?? globalSettings ?? {};
            const next = {
              ...cur,
              project: {
                ...(cur as any).project,
                layoutMode: 'responsive' as const,
              },
            };
            globalSettingsRef.current = next as any;
            setGlobalSettings(next as any);
          } catch (err) {
            console.warn('[App] Failed to stamp layoutMode=responsive on AI-generated project', err);
          }

          // NOW sync beats to the new project (createProject updated currentProjectRef)
          syncProjectData();

          // CRITICAL: Update both refs atomically
          // pendingNewProjectIdRef stores the new ID so the load effect knows to skip
          // until currentProject catches up
          pendingNewProjectIdRef.current = newProjectId;
          loadedProjectIdRef.current = newProjectId;
          resumeAutoSave();

          // Trigger an immediate save to persist beats to the new project
          markChanged();
          saveNow();
        } catch (error) {
          console.error('[App] Failed to auto-save injected story:', error);
          // Clear pending flag on error to allow normal operation to resume
          pendingNewProjectIdRef.current = null;
          resumeAutoSave();
        } finally {
          // Reset flags only if this is still the active injection
          if (currentInjectionIdRef.current === injectionId) {
            injectionSaveInProgressRef.current = false;
          }
        }
      })();
    };

    // No cleanup needed - the async IIFE will check injectionId to prevent duplicate saves
  }, [actions, markChanged, createProject, syncProjectData, saveNow, pauseAutoSave, resumeAutoSave, makeApplyStoryDeps]);

  useEffect(() => {
    // MCP WebSocket integration is disabled by default to reduce noise
    // In Electron: Enable via app menu "Enable MCP Integration"
    // In web: App Preferences → Claude Desktop integration (asaps_mcp_enabled)

    // Shared state for cleanup and connection control
    let isCleanedUp = false;
    let mcpShouldBeEnabled = false; // Tracks current MCP setting state
    let hasLoggedFailure = false;
    let connectionAttempts = 0;
    const wsInstanceId = `ws_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;

    // Connect to WebSocket server
    const connectWebSocket = () => {
      // Don't reconnect if we've been cleaned up or MCP is disabled
      if (isCleanedUp || !mcpShouldBeEnabled) {
        return;
      }

      connectionAttempts++;
      const wsUrl = 'ws://localhost:3001';

      // Only log first connection attempt
      if (connectionAttempts === 1) {
        console.log(`[App] Connecting to WebSocket server: ${wsUrl}`);
      }

      try {
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          console.log(`[App] WebSocket connected to API server`);
          hasLoggedFailure = false; // Reset on successful connection
          connectionAttempts = 0;
        };

        ws.onmessage = (event) => {
          // Ignore messages if we've been cleaned up
          if (isCleanedUp) return;

          try {
            const message = JSON.parse(event.data);
            const messageTime = new Date().toISOString();
            console.log(`[App] WebSocket message received at ${messageTime}:`, message.event);
            if (message.data?.injectedAt) {
              console.log('[App] Message injectedAt:', message.data.injectedAt);
            }
            if (message.timestamp) {
              console.log('[App] Message server timestamp:', message.timestamp);
            }

            if (message.event === 'story:inject' && message.data) {
              console.log(`[App] Processing story:inject event on instance ${wsInstanceId}...`);
              // Use the ref to call the latest callback
              if (handleStoryGeneratedRef.current) {
                handleStoryGeneratedRef.current(message.data);
              } else {
                console.warn('[App] handleStoryGeneratedRef.current is null, cannot process story');
              }
            } else if (message.event === 'story:request-state') {
              // Server is requesting current state - could implement state reporting
              console.log('[App] State request received (not implemented)');
            }
          } catch (error) {
            console.error('[App] Failed to parse WebSocket message:', error);
          }
        };

        ws.onclose = () => {
          wsRef.current = null;
          // Only reconnect if we haven't been cleaned up AND MCP is still enabled
          if (!isCleanedUp && mcpShouldBeEnabled) {
            setTimeout(connectWebSocket, 10000); // 10 seconds instead of 3
          }
        };

        ws.onerror = () => {
          // Only log error once to reduce console spam
          if (!hasLoggedFailure) {
            console.log('[App] WebSocket server not available (MCP server not running) - will retry silently');
            hasLoggedFailure = true;
          }
        };
      } catch (error) {
        // Only log once
        if (!hasLoggedFailure) {
          console.log('[App] WebSocket connection failed - MCP server not running');
          hasLoggedFailure = true;
        }
        // Only retry if we haven't been cleaned up AND MCP is still enabled
        if (!isCleanedUp && mcpShouldBeEnabled) {
          setTimeout(connectWebSocket, 10000);
        }
      }
    };

    // Initialize MCP connection based on settings
    const initMcpConnection = async () => {
      // Check if we're in Electron with the settings API
      if (window.electronAPI?.settings?.getMcpEnabled) {
        try {
          mcpShouldBeEnabled = await window.electronAPI.settings.getMcpEnabled();
        } catch (err) {
          console.log('[App] Failed to get MCP setting from Electron:', err);
          mcpShouldBeEnabled = false;
        }
      } else {
        // Fallback to localStorage for web mode
        mcpShouldBeEnabled = localStorage.getItem('asaps_mcp_enabled') === 'true';
      }

      if (!mcpShouldBeEnabled || isCleanedUp) {
        // MCP integration disabled - skip WebSocket connection
        console.log('[App] MCP integration disabled - WebSocket connection skipped');
        return;
      }

      console.log('[App] MCP integration enabled - connecting to WebSocket server');
      connectWebSocket();
    };

    // MCP on/off: Electron menu / App Preferences (IPC) or, in the browser
    // build, App Preferences' toggle (window event) — one handler for both.
    const applyMcpSetting = (enabled: boolean) => {
        console.log('[App] MCP setting changed:', enabled);
        mcpShouldBeEnabled = enabled; // Update the flag so retry loops stop

        if (enabled && !wsRef.current) {
          // Setting enabled, start connection
          hasLoggedFailure = false; // Reset so we log on new connection attempts
          connectionAttempts = 0;
          connectWebSocket();
        } else if (!enabled) {
          // Setting disabled, close connection and stop retries
          console.log('[App] MCP disabled - closing WebSocket and stopping retries');
          if (wsRef.current) {
            wsRef.current.close();
            wsRef.current = null;
          }
        }
    };
    let unsubscribeMcpSetting: (() => void) | undefined;
    if (window.electronAPI?.onMcpSettingChanged) {
      unsubscribeMcpSetting = window.electronAPI.onMcpSettingChanged(applyMcpSetting);
    } else {
      const onWebMcp = (e: Event) => applyMcpSetting(!!(e as CustomEvent).detail?.enabled);
      window.addEventListener('asaps:mcp-setting-changed', onWebMcp);
      unsubscribeMcpSetting = () => window.removeEventListener('asaps:mcp-setting-changed', onWebMcp);
    }

    // Listen for story injection from Electron IPC (when running as desktop app)
    let unsubscribeStoryInject: (() => void) | undefined;
    if (window.electronAPI?.onStoryInject) {
      unsubscribeStoryInject = window.electronAPI.onStoryInject((data) => {
        console.log('[App] Story injection received via IPC:', data.metadata?.title);
        if (handleStoryGeneratedRef.current) {
          handleStoryGeneratedRef.current(data);
        } else {
          console.warn('[App] handleStoryGeneratedRef.current is null, cannot process injected story');
        }
      });
      console.log('[App] Registered IPC listener for story injection');
    }

    // Start initialization
    initMcpConnection();

    return () => {
      isCleanedUp = true;
      mcpShouldBeEnabled = false; // Ensure retries stop on cleanup
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      if (unsubscribeMcpSetting) {
        unsubscribeMcpSetting();
      }
      if (unsubscribeStoryInject) {
        unsubscribeStoryInject();
      }
    };
  }, []); // Only run once on mount

  // Track loaded project to avoid re-loading the same project
  const loadedProjectIdRef = useRef<string | null>(null);

  // Open a project where it was left. The load effect below marks the project
  // in the same tick it sets the beats, so this runs once they have committed;
  // it must stay declared BEFORE that effect, or it would see the old beats.
  const uiRestorePendingRef = useRef<string | null>(null);
  const [uiRestoredFor, setUiRestoredFor] = useState<string | null>(null);
  useEffect(() => {
    const id = currentProject?.id;
    if (!id || uiRestorePendingRef.current !== id) return;
    uiRestorePendingRef.current = null;
    const { beatId } = readProjectUiState(id);
    const beat = beatId ? state.beats.find(b => b.id === beatId) : undefined;
    if (beat) setSelectedBeat(beat);
    setUiRestoredFor(id);
  }, [state.beats, currentProject?.id]);
  useEffect(() => {
    if (currentProject?.id && uiRestoredFor === currentProject.id) writeProjectUiState(currentProject.id, { beatId: selectedBeat?.id ?? null });
  }, [selectedBeat?.id, uiRestoredFor, currentProject?.id]);
  // Track if we've already initialized to prevent React Strict Mode double-init
  const hasInitializedRef = useRef<boolean>(false);

  // LocalStorage key for remembering last used project
  const LAST_PROJECT_KEY = 'asaps-last-project-id';
  // CRITICAL: Track when we're transitioning to a new project after save
  // This prevents the load effect from trying to reload the old project
  // during the async window between saveCurrentProject completing and
  // React propagating the new currentProject value
  const pendingNewProjectIdRef = useRef<string | null>(null);

  // Save current project ID to localStorage so we can restore it on next session
  // This prevents the "reset to untitled project" issue when user comes back
  useEffect(() => {
    if (currentProject && currentProject.id) {
      try {
        localStorage.setItem(LAST_PROJECT_KEY, currentProject.id);
        console.log('[App] Saved last project ID to localStorage:', currentProject.id);
      } catch (e) {
        console.warn('[App] Failed to save last project ID to localStorage:', e);
      }
    }
  }, [currentProject?.id]);

  // Desktop: tell the main process which project is open, so File ▸ Save As
  // suggests this project's folder or name, not the last one opened.
  useEffect(() => {
    window.electronAPI?.setCurrentProject?.({
      projectId: currentProject?.id ?? null,
      directoryPath: projectFormat === 'directory' ? projectPath : null,
      name: currentProject?.name,
    });
  }, [currentProject?.id, currentProject?.name, projectFormat, projectPath]);

  // Validate external assets on project open (Electron only)
  useEffect(() => {
    // The previous project's "assets missing" dialog doesn't belong to this one.
    setMissingAssetsInfo(null);
    const assetsPathToCheck = currentProject?.assetsPath || (currentProject as any)?.directoryPath;
    if (!assetsPathToCheck || !(window as any).electronAPI?.fs) return;

    let stale = false;
    validateProjectAssets(assetsPathToCheck).then(result => {
      if (stale) return;
      if (result.missing.length > 0) {
        console.warn(`[App] ${result.missing.length} missing assets detected in ${assetsPathToCheck}`);
        setMissingAssetsInfo({ missing: result.missing, path: assetsPathToCheck });
      }
    }).catch(err => {
      console.warn('[App] Asset validation failed:', err);
    });
    return () => { stale = true; };
  }, [currentProject?.id]); // Re-validate when project changes

  // Initialize with a basic story and create untitled project on mount
  useEffect(() => {
    const initializeApp = async () => {
      // CRITICAL: Prevent double initialization from React Strict Mode
      if (hasInitializedRef.current) {
        console.log('[App] Skipping init - already initialized');
        return;
      }

      // CRITICAL: Wait for storage to be initialized before checking for projects
      if (!storageInitialized) {
        console.log('[App] Waiting for storage initialization...');
        return;
      }

      console.log('[App] Initializing app - currentProject:', currentProject, 'beats.length:', state.beats.length);

      // CRITICAL FIX: Reset loadedProjectIdRef on fresh start
      // This ensures projects always load fresh when app starts
      if (!currentProject) {
        console.log('[App] Resetting loadedProjectIdRef to null (fresh start)');
        loadedProjectIdRef.current = null;
      }

      // CRITICAL FIX: Check if there are ANY projects first
      const hasAnyProjects = currentProject !== null && currentProject !== undefined;

      if (!hasAnyProjects && state.beats.length === 0) {
        console.log('[App] No current project and no beats - checking for last session or existing projects');

        // Start-window boot intent. When the Electron start window
        // hands off to the editor, it encodes the user's pick as
        // URL query params. Consuming them here overrides the
        // standard lastProjectId restore so the user lands exactly
        // where they intended. The session-flag trigger that opens
        // the in-editor modal Browser also gets suppressed for
        // these explicit-pick boots so the user isn't shown the
        // Browser they just used.
        try {
          const url = new URL(window.location.href);
          const intent = {
            openProject: url.searchParams.get('openProject') || undefined,
            createEmpty: url.searchParams.get('createEmpty') === '1',
            openStoryGen: url.searchParams.get('openStoryGen') === '1',
            openIdeator: url.searchParams.get('openIdeator') === '1',
          };
          const hasIntent = !!(intent.openProject || intent.createEmpty || intent.openStoryGen || intent.openIdeator);
          if (hasIntent) {
            console.log('[App] Consuming start-window boot intent:', intent);
            // Mark session as started so the in-editor Browser
            // doesn't overlay on top of the intent's destination.
            sessionStorage.setItem('asaps:session-started', '1');
            hasInitializedRef.current = true;

            // Clean the params from the URL so a manual reload
            // doesn't re-fire the same intent — keep the path/hash,
            // drop the query.
            window.history.replaceState({}, '', window.location.pathname + window.location.hash);

            if (intent.openProject) {
              const loaded = await loadProject(intent.openProject);
              if (!loaded) {
                console.warn('[App] openProject intent failed; project not found, falling through');
                hasInitializedRef.current = false;
              } else {
                return; // Done — editor lands on the chosen project.
              }
            } else if (intent.openStoryGen) {
              // Defer to next tick so the Header listener is mounted.
              setTimeout(() => {
                window.dispatchEvent(new CustomEvent('asaps:open-story-generator'));
              }, 0);
            } else if (intent.openIdeator) {
              setTimeout(() => {
                window.dispatchEvent(new CustomEvent('asaps:open-ideator'));
              }, 0);
            } else if (intent.createEmpty) {
              setTimeout(() => {
                window.dispatchEvent(new CustomEvent('asaps:open-new-project-dialog'));
              }, 0);
            }
            // Empty / Prompt / Ideator intents fall through to the
            // existing untitled-project bootstrap so the editor has
            // a baseline to load into.
          }
        } catch (intentErr) {
          console.warn('[App] Failed to read start-window intent (non-fatal):', intentErr);
        }

        // FIRST: Check if we have a last used project ID in localStorage
        // This restores the user's session when they come back after being away
        try {
          const lastProjectId = localStorage.getItem(LAST_PROJECT_KEY);
          if (lastProjectId) {
            console.log('[App] Found last project ID in localStorage:', lastProjectId);
            hasInitializedRef.current = true;
            const loaded = await loadProject(lastProjectId);
            if (loaded) {
              console.log('[App] SUCCESS: Restored last session project');
              // Boot trigger for the Project Browser. We always
              // restore the user's place (loaded project + ready to
              // edit), and on the *first* cold load of this browser
              // / Electron session we overlay the Browser on top so
              // the author can choose: continue editing the restored
              // project (one-click via the Continue banner), switch
              // to another, or start fresh. In-session reloads bypass
              // the Browser entirely — once the session flag is set,
              // we trust the author is mid-work and skip straight to
              // the editor.
              const SESSION_FLAG = 'asaps:session-started';
              const isFreshSession = !sessionStorage.getItem(SESSION_FLAG);
              if (isFreshSession) {
                sessionStorage.setItem(SESSION_FLAG, '1');
                console.log('[App] First cold load this session; opening Project Browser');
                // Dispatched on next tick so the editor mounts first
                // and the Browser overlays cleanly.
                setTimeout(() => {
                  window.dispatchEvent(new CustomEvent('asaps:open-project-browser'));
                }, 0);
              }
              return; // Exit early - project loaded
            } else {
              console.log('[App] Last project no longer exists, falling back to untitled search');
              // Clear the invalid last project ID
              localStorage.removeItem(LAST_PROJECT_KEY);
            }
          }
        } catch (e) {
          console.warn('[App] Failed to restore last project from localStorage:', e);
        }

        // Reset hasInitializedRef in case it was set by failed last project load
        hasInitializedRef.current = false;

        // SECOND: Look for existing untitled projects
        try {
          const projectsResult = await storage.listProjects();
          if (projectsResult.success && projectsResult.data) {
            // Find ALL untitled projects, sorted by modification date (newest first)
            const untitledProjects = projectsResult.data
              .filter(p => p.name === 'Untitled Project')
              .sort((a, b) => new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime());

            console.log('[App] Found', untitledProjects.length, 'untitled projects');

            if (untitledProjects.length > 0) {
              // Clean up all but the most recent untitled project — but never
              // silently delete one that shows evidence of work: more beats
              // than the 3-beat starter seed, or a re-save after creation.
              // Those get renamed so they surface in the library instead.
              if (untitledProjects.length > 1) {
                console.log('[App] Cleaning up', untitledProjects.length - 1, 'old untitled projects');
                for (let i = 1; i < untitledProjects.length; i++) {
                  const stale = untitledProjects[i];
                  try {
                    // Stored rows hold serialized story JSON, not Story instances.
                    const staleStory = stale.story as unknown as { beats?: unknown[] } | undefined;
                    const beatCount = Array.isArray(staleStory?.beats) ? staleStory.beats.length : 0;
                    const savedAfterCreation =
                      new Date(stale.modifiedAt).getTime() - new Date(stale.createdAt).getTime() > 5000;
                    if (beatCount > 3 || savedAfterCreation) {
                      const date = new Date(stale.modifiedAt).toISOString().slice(0, 10);
                      await storage.updateProject({ ...stale, name: `Recovered story (${date})` });
                      console.log('[App] Preserved old untitled project as recovered:', stale.id);
                    } else {
                      await storage.deleteProject(stale.id);
                      console.log('[App] Deleted pristine old untitled project:', stale.id);
                    }
                  } catch (e) {
                    console.warn('[App] Failed to clean up old untitled project:', e);
                  }
                }
              }

              // Load the most recent untitled project
              const existingUntitled = untitledProjects[0];
              console.log('[App] Loading most recent untitled project:', existingUntitled.id);
              hasInitializedRef.current = true;

              const loaded = await loadProject(existingUntitled.id);
              if (loaded) {
                console.log('[App] SUCCESS: Loaded existing untitled project');
                return; // Exit early - project loaded, beats will come from project
              } else {
                console.log('[App] FAILED to load existing untitled project, creating new one');
              }
            }
          }
        } catch (error) {
          console.warn('[App] Could not check for existing untitled projects:', error);
        }

        console.log('[App] No last project or existing untitled project found - initializing from scratch');

        // Mark as initialized BEFORE async operations to prevent race conditions
        hasInitializedRef.current = true;

        // Initialize the story first (creates the 3-beat base story)
        // This is async - beats will appear in state shortly
        initializeStory();
        console.log('[App] AFTER initializeStory called - beats will appear soon via React state update');

        // NOTE: Do NOT mark as changed here - the default story is not "unsaved work"
        // Only mark as changed when user actually makes changes
        // This prevents showing "unsaved" indicator for a fresh default story

        // Create untitled project - the loading effect will handle saving beats when they appear
        // CRITICAL: Retry project creation if it fails to ensure we have a valid project
        let retryCount = 0;
        const maxRetries = 3;
        while (retryCount < maxRetries) {
          try {
            console.log(`[App] Creating untitled project (attempt ${retryCount + 1}/${maxRetries})...`);
            await createProject('Untitled Project', 'Auto-saved untitled work');
            console.log('[App] SUCCESS: Created untitled project');
            break; // Success, exit retry loop
          } catch (error) {
            retryCount++;
            console.error(`[App] FAILED to create untitled project (attempt ${retryCount}/${maxRetries}):`, error);
            if (retryCount < maxRetries) {
              // Wait a bit before retrying
              await new Promise(resolve => setTimeout(resolve, 500));
            } else {
              console.error('[App] CRITICAL: All project creation attempts failed. User may need to manually save.');
            }
          }
        }
      } else {
        console.log('[App] SKIPPING initialization - hasAnyProjects:', hasAnyProjects, 'beats.length:', state.beats.length);
      }
    };

    initializeApp();
   
  }, [currentProject, state.beats.length, storage, loadProject, storageInitialized]);

  // What belongs to the open project without being part of its story: the
  // selection, panels showing its data, the Debug and Preview traces on the
  // flowchart, roles cast in the Preview, an open diff. Every path that puts
  // a different project on screen (switching, importing, generating, deleting)
  // clears them, so nothing of the old project shows over the new one.
  const resetProjectUi = useCallback(() => {
    setSelectedBeat(null);
    setSelectedCluster(null);
    setShowCharacterManager(false);
    setShowAssetManager(false);
    setShowSettings(false);
    setFindChange(null);
    setHighlightedBeatIds([]);
    setPwVisitedBeatIds([]);
    setPwCurrentBeatId(null);
    setRolePreviewCasting({});
    setDiffViewerFile(null);
  }, []);
  const resetProjectUiRef = useRef(resetProjectUi);
  resetProjectUiRef.current = resetProjectUi;

  // A story about to become a NEW project (an import, an AI-generated or
  // MCP-sent story) starts from nothing of the open project's: not its
  // assets, characters, feelings model, AI changes, Story Logic results or
  // AI sessions, and (unless the caller keeps them) not its settings, theme
  // or translations. These paths skip the load effect, so they must clear
  // what it would have replaced; otherwise the next save writes the old
  // project's things into the new one.
  const forgetOpenProject = useCallback((opts: { keepSettings?: boolean } = {}) => {
    resetProjectUi();
    setAssets([]);
    setCharacters([]);
    setEmotionPalette(DEFAULT_EMOTION_PALETTE.map((e) => ({ ...e })));
    setTraitModulations(DEFAULT_TRAIT_MODULATIONS.map((m) => ({ ...m })));
    generationReviewRef.current = null;
    setGenerationReviewTick((t) => t + 1);
    aiEditsRef.current = null;
    storyLogicRef.current = null;
    debugWindowManager.setStoryLogic(null);
    setAiEditsTick((t) => t + 1);
    ideatorSessionsRef.current = [];
    coDesignerSessionsRef.current = [];
    if (!opts.keepSettings) {
      const fresh = normalizeGlobalSettings(undefined);
      globalSettingsRef.current = fresh;
      setGlobalSettings(fresh);
      setCurrentThemeId(undefined);
      translationActionsRef.current?.clearTranslations();
    }
  }, [resetProjectUi]);
  const forgetOpenProjectRef = useRef(forgetOpenProject);
  forgetOpenProjectRef.current = forgetOpenProject;

  // Load project data when currentProject changes
  useEffect(() => {
    // Skip if no change or already loaded
    if (injectionSaveInProgressRef.current || !currentProject || currentProject.id === loadedProjectIdRef.current) {
      return;
    }

    console.log('[App] Project LOAD EFFECT: loading', currentProject.name, '(', currentProject.id, ')');

    // CRITICAL FIX: Check if we're in the middle of a save-to-new-project transition
    // This happens when saveCurrentProject creates a new project but React hasn't
    // propagated the new currentProject value yet. During this window, we should
    // NOT try to reload the old project.
    if (pendingNewProjectIdRef.current) {
      // 'pending' means we're waiting for saveCurrent to complete
      if (pendingNewProjectIdRef.current === 'pending') {
        console.log('[App] >>> SKIPPED loading - save in progress, waiting for new project ID');
        console.log('[App] ==========================================');
        return;
      }

      // Check if currentProject has caught up to the new project ID
      if (currentProject.id === pendingNewProjectIdRef.current) {
        // Transition complete! Clear the pending flag and mark as loaded
        console.log('[App] >>> Transition complete! currentProject caught up to new project:', currentProject.id);
        pendingNewProjectIdRef.current = null;
        loadedProjectIdRef.current = currentProject.id;
        console.log('[App] ==========================================');
        return;
      } else if (loadedProjectIdRef.current === pendingNewProjectIdRef.current) {
        // The pending project was already loaded — user has switched to a different project.
        // Clear the stale pending flag and proceed with loading the new project.
        console.log('[App] >>> Clearing stale pendingNewProjectIdRef (was:', pendingNewProjectIdRef.current, ') — user switched to:', currentProject.id);
        pendingNewProjectIdRef.current = null;
        // Fall through to load the project normally
      } else {
        // Still in transition - currentProject has old ID, skip reload
        console.log('[App] >>> SKIPPED loading - in transition to new project. currentProject:', currentProject.id, 'pending:', pendingNewProjectIdRef.current);
        console.log('[App] ==========================================');
        return;
      }
    }

    console.log('[App] >>> WILL LOAD project:', currentProject.id);

    try {
      // Check if this is a newly created untitled project (will have no beats)
      // CRITICAL FIX: Check if the project story actually has beats array with data
      const projectStory = currentProject.story as any;
      const beatsExist = projectStory?.beats && Array.isArray(projectStory.beats) && projectStory.beats.length > 0;
      const isNewUntitledProject = currentProject.name === 'Untitled Project' && !beatsExist;

      // CRITICAL FIX: Detect if we're SWITCHING from another project
      // If loadedProjectIdRef is set and different, we're switching projects and should LOAD, not SAVE
      const isSwitchingFromAnotherProject = loadedProjectIdRef.current !== null &&
                                             loadedProjectIdRef.current !== currentProject.id;

      console.log('[App] projectStory:', !!projectStory);
      console.log('[App] beatsExist:', beatsExist, 'beats.length:', projectStory?.beats?.length);
      console.log('[App] isNewUntitledProject:', isNewUntitledProject);
      console.log('[App] isSwitchingFromAnotherProject:', isSwitchingFromAnotherProject);
      console.log('[App] current beats.length:', beatsRef.current.length);

      if (isSwitchingFromAnotherProject) {
        // SWITCHING PROJECTS: Always load the new project's data
        console.log('[App] >>> SWITCHING to different project - loading its data');

        // CRITICAL: Clear UI selections before loading new project data
        // This prevents stale beat/cluster references from leaking across projects.
        // The Debug window stays open and follows the new project (it used to
        // be marked closed here while still open, and then showed the old one).
        resetProjectUiRef.current();
        // Clear assets immediately — async loadAssets() below replaces them
        // for the new project, but the gap was long enough for the previous
        // project's blob URLs to flash in panels that opened during the switch.
        setAssets([]);
        const projectData = loadProjectData(currentProject);
        reportDroppedBeats(
          projectData.droppedBeats,
          (currentProject.story as any)?.beats || [],
          projectData.beats,
        );
        console.log('[App] >>> Loaded data:', {
          title: projectData.title,
          beats: projectData.beats.length,
          connections: projectData.connections?.length || 0,
          characters: projectData.characters?.length || 0,
          clusters: projectData.clusters?.length || 0,
          containerBeatPositions: projectData.containerBeatPositions?.length || 0
        });

        actionsRef.current.loadStoryData({
          title: projectData.title,
          author: projectData.author,
          beats: projectData.beats,
          connections: projectData.connections || [],
          story: currentProject.story,
          settings: projectData.settings,
          environment: projectData.environment,
          characters: projectData.characters,
          clusters: projectData.clusters,
          containerBeatPositions: projectData.containerBeatPositions || []
        });

        // Immediately update refs to prevent syncProjectData from reading stale data
        // before the useEffect that normally syncs these fires
        beatsRef.current = projectData.beats;
        connectionsRef.current = projectData.connections || [];
        clustersRef.current = projectData.clusters || [];
        containerBeatPositionsRef.current = projectData.containerBeatPositions || [];

        setCharacters(projectData.characters || []);
        {
          const persistedPalette = (projectData as any).emotionPalette as EmotionDefinition[] | undefined;
          setEmotionPalette(
            Array.isArray(persistedPalette) && persistedPalette.length > 0
              ? persistedPalette.map((e) => ({ ...e }))
              : DEFAULT_EMOTION_PALETTE.map((e) => ({ ...e })),
          );
          const persistedMods = (projectData as any).traitModulations as TraitEmotionWeight[] | undefined;
          setTraitModulations(
            Array.isArray(persistedMods)
              ? persistedMods.map((m) => ({ ...m }))
              : DEFAULT_TRAIT_MODULATIONS.map((m) => ({ ...m })),
          );
        }
        if (projectData.settings) {
          actionsRef.current.updateSettings(projectData.settings);
        }

        // Load assets from storage using HybridStorageAdapter (falls back to filesystem for directory projects)
        const loadAssets = async () => {
          try {
            console.log('[App] >>> Loading assets for project:', currentProject.id);
            const storage = getStorageAdapter();
            await storage.initialize();
            console.log('[App] >>> HybridStorageAdapter initialized');

            // Register external assets folder if configured (Electron IndexedDB projects)
            if (currentProject.assetsPath && !!(window as any).electronAPI?.fs) {
              const api = (window as any).electronAPI;
              const sep = currentProject.assetsPath.includes('\\') ? '\\' : '/';
              const assetsDir = [currentProject.assetsPath, 'assets'].join(sep);
              const manifestPath = [assetsDir, '_manifest.json'].join(sep);

              const folderExists = await api.fs.exists(assetsDir);
              if (folderExists) {
                try {
                  const manifestExists = await api.fs.exists(manifestPath);
                  if (manifestExists) {
                    const raw = await api.fs.readFile(manifestPath, 'utf-8');
                    const text = typeof raw === 'string' ? raw : new TextDecoder().decode(raw);
                    const manifest = JSON.parse(text);
                    if (manifest.assets) {
                      const registered = await storage.registerDirectoryAssets(
                        currentProject.id,
                        assetsDir,
                        manifest.assets,
                      );
                      console.log('[App] >>> Registered', registered, 'external assets from', assetsDir);
                    }
                  }
                } catch (manifestErr) {
                  console.warn('[App] >>> Error reading external assets manifest:', manifestErr);
                }
              } else {
                // Assets folder missing — prompt user to relocate
                console.warn('[App] >>> External assets folder not found:', assetsDir);
                const msgResult = await api.dialog?.message?.({
                  type: 'warning',
                  title: 'Assets Folder Not Found',
                  message: `The assets folder was not found`,
                  detail: `Expected location: ${currentProject.assetsPath}\n\nWould you like to locate the folder?`,
                  buttons: ['Locate Folder', 'Continue Without'],
                  defaultId: 0,
                  cancelId: 1,
                });

                if (msgResult?.response === 0) {
                  const folderResult = await api.dialog?.open?.({
                    properties: ['openDirectory'],
                  });
                  if (!folderResult?.canceled && folderResult?.filePaths?.[0]) {
                    const newPath = folderResult.filePaths[0];
                    updateMetadata({ assetsPath: newPath });
                    // Try to register from new path
                    const newAssetsDir = [newPath, 'assets'].join(sep);
                    const newManifestPath = [newAssetsDir, '_manifest.json'].join(sep);
                    try {
                      const newManifestExists = await api.fs.exists(newManifestPath);
                      if (newManifestExists) {
                        const raw = await api.fs.readFile(newManifestPath, 'utf-8');
                        const text = typeof raw === 'string' ? raw : new TextDecoder().decode(raw);
                        const manifest = JSON.parse(text);
                        if (manifest.assets) {
                          await storage.registerDirectoryAssets(currentProject.id, newAssetsDir, manifest.assets);
                        }
                      }
                    } catch (relocateErr) {
                      console.warn('[App] >>> Error reading manifest from relocated folder:', relocateErr);
                    }
                  }
                }
              }
            }

            // listAssets returns metadata only, we need to load blobs separately
            const assetInfoList = await storage.listAssets(currentProject.id);
            console.log('[App] >>> Found', assetInfoList.length, 'assets in storage');

            const uiAssets: Asset[] = [];
            for (const assetInfo of assetInfoList) {
              // Load the actual blob from storage (respects hybrid storage routing)
              const blob = await storage.loadAsset(assetInfo.id);
              if (blob) {
                const url = URL.createObjectURL(blob);
                uiAssets.push({
                  id: assetInfo.id,
                  name: assetInfo.filename,
                  type: assetInfo.mimeType.startsWith('image/') ? 'image' :
                        assetInfo.mimeType.startsWith('audio/') ? 'audio' :
                        assetInfo.mimeType.startsWith('video/') ? 'video' :
                        assetInfo.mimeType.includes('font') ? 'font' : 'image',
                  subType: (assetInfo as { subType?: Asset['subType'] }).subType,
                  url,
                  size: assetInfo.size,
                  uploadedAt: new Date(assetInfo.uploadedAt),
                  // Phase 3.3 — carry variants from the metadata bag
                  // into the top-level Asset.variants field the UI and
                  // resolver consume. Absent → no override (unchanged
                  // behavior).
                  ...(Array.isArray((assetInfo as any).metadata?.variants) &&
                  (assetInfo as any).metadata.variants.length > 0
                    ? { variants: (assetInfo as any).metadata.variants }
                    : {}),
                });
                console.log('[App] >>> Asset loaded:', assetInfo.filename, '(location:', assetInfo.location, ')');
              } else {
                console.warn('[App] >>> Could not load blob for asset:', assetInfo.filename);
              }
            }

            setAssets(uiAssets);
            setAssetsLoadedFor(currentProject.id);
            console.log('[App] >>> Total assets loaded:', uiAssets.length);
          } catch (err) {
            console.error('[App] >>> Error loading assets from IndexedDB:', err);
            // Fallback: load assets directly from filesystem for directory projects
            if (projectFormat === 'directory' && projectPath) {
              console.log('[App] >>> Falling back to direct filesystem asset loading');
              const dirAssets = await loadAssetsFromDirectory(projectPath);
              setAssets(dirAssets);
              setAssetsLoadedFor(currentProject.id);
            }
          }
        };
        loadAssets();

        // Restore global settings from project (if saved). A project WITHOUT
        // saved settings (every freshly created one) must reset to pristine
        // defaults — otherwise the previous project's settings stay in state
        // and silently become the new project's theme.
        if (currentProject.globalSettings) {
          console.log('[App] >>> Restoring globalSettings from project');
          notifyIfCorrupted(currentProject);
          setGlobalSettings(normalizeGlobalSettings(currentProject.globalSettings));
          applyProjectAIDefaults(currentProject.globalSettings);
        } else {
          console.log('[App] >>> Project has no globalSettings — resetting to defaults');
          setGlobalSettings(normalizeGlobalSettings(undefined));
        }

        // ALWAYS set theme ID from project (clear if undefined to prevent bleed between projects)
        console.log('[App] >>> Setting themeId from project:', currentProject.themeId || '(none)');
        setCurrentThemeId(currentProject.themeId);
        restoreGenerationReviewFrom(currentProject);

        // Load translations from project (sync against current source to detect new fields)
        // IMPORTANT: Build projectData from currentProject directly instead of reading
        // from IndexedDB (which may be stale after git reset — race with async updateProject).
        if (currentProject.translations?.length) {
          const isDirectoryProject = !!(currentProject as any).directoryPath || projectFormat === 'directory';
          let translations = normalizeTranslationResources(currentProject.translations);
          const manifest = currentProject.translationManifest;

          // Clean stale markers baked into committed translation files BEFORE sync
          if (isDirectoryProject) {
            translations = translations.map((t: any) => ({
              ...t,
              strings: Object.fromEntries(
                Object.entries(t.strings as Record<string, { value: string; status: string }>).map(
                  ([k, v]) => [k, v.status === 'stale' ? { ...v, status: 'translated' } : v]
                )
              ),
            }));
          }

          const projectData = {
            project: {
              ...currentProject,
              story: currentProject.story,
            },
          };
          // Diagnostic: check story structure for translation extraction
          const storyCheck = (currentProject.story as any);
          const beatsCheck = storyCheck?.beats;
          const beatsIsArray = Array.isArray(beatsCheck);
          const beatsCount = beatsIsArray ? beatsCheck.length : (beatsCheck instanceof Map ? beatsCheck.size : 'unknown');
          const beat109 = beatsIsArray
            ? beatsCheck.find((b: any) => b.id === 'beat_109')
            : (beatsCheck instanceof Map ? beatsCheck.get('beat_109') : null);
          console.log('[App] Translation extraction diagnostic:', {
            isDirectoryProject,
            beatsIsArray,
            beatsType: beatsCheck?.constructor?.name,
            beatsCount,
            beat109Found: !!beat109,
            beat109Type: beat109?.type,
            beat109HasQuestion: !!beat109?.parameters?.question,
          });

          translationActions.loadTranslations(translations, manifest, projectData);
          translationsLoadedForRef.current = currentProject.id;

          // For directory projects: persist updated _sourceSnapshot to disk
          if (isDirectoryProject) {
            setTimeout(() => {
              markChanged();
              saveNow();
              console.log('[App] >>> Persisted translation sync (updated _sourceSnapshot)');
            }, 1000);
          }
          console.log('[App] >>> Loaded', translations.length, 'translation(s)', 'with sync');
        } else {
          translationActions.clearTranslations();
          translationsLoadedForRef.current = currentProject.id;
        }

        setIsUntitledProject(currentProject.name === 'Untitled Project');
        loadedProjectIdRef.current = currentProject.id;
        uiRestorePendingRef.current = currentProject.id;

        // Unify the two Empty doors (eval §2.1 #3): a dialog-created project
        // used to load as a BLANK grid while the scratch path got the
        // 3-beat starter. Born-this-session + zero beats = fresh creation →
        // seed the starter story; the title stays the name the author typed.
        if (beatsRef.current.length === 0 && isProjectNew(currentProject.id)) {
          console.log('[App] >>> Seeding starter story into fresh named project');
          initializeStory();
          actions.setTitle(currentProject.name);
        }
        console.log('[App] >>> Project switch complete');
      } else if (isNewUntitledProject && beatsRef.current.length > 0) {
        // New untitled project AND beats have been created - save current story state to it
        // This only happens when creating a NEW project in this session, not when switching
        console.log('[App] >>> SAVING beats to NEW untitled project');
        setSelectedBeat(null);
        setSelectedCluster(null);

        const storyData = {
          title: titleRef.current,
          author: authorRef.current,
          beats: beatsRef.current,
          characters: charactersRef.current,
          connections: connectionsRef.current,
          emotionPalette: emotionPaletteRef.current.map((e) => ({ ...e })),
          traitModulations: traitModulationsRef.current.map((m) => ({ ...m })),
        };

        console.log('[App] Story data to save:', {
          title: storyData.title,
          beats: storyData.beats.length,
          characters: storyData.characters.length,
          connections: storyData.connections.length
        });

        updateMetadata({ name: 'Untitled Project', description: 'Auto-saved untitled work' });
        updateStory(storyData);
        translationActions.clearTranslations();
        loadedProjectIdRef.current = currentProject.id;
        setAssetsLoadedFor(currentProject.id);
        setIsUntitledProject(true);

        console.log('[App] >>> SUCCESS: Saved beats to new untitled project');
      } else if (isNewUntitledProject && beatsRef.current.length === 0) {
        // Existing untitled project with no beats - initialize default story
        console.log('[App] >>> Untitled project has no beats - initializing default story');
        setSelectedBeat(null);
        setSelectedCluster(null);

        // CRITICAL FIX: Even when waiting for beats, restore globalSettings immediately
        // This ensures hotspot settings (showInPreview, labelDisplay) are applied
        if (currentProject.globalSettings) {
          console.log('[App] >>> Restoring globalSettings from untitled project');
          notifyIfCorrupted(currentProject);
          setGlobalSettings(normalizeGlobalSettings(currentProject.globalSettings));
        } else {
          // No saved settings — pristine defaults, not the previous project's
          console.log('[App] >>> Untitled project has no globalSettings — resetting to defaults');
          setGlobalSettings(normalizeGlobalSettings(undefined));
        }

        // Initialize the default 3-beat story (title, intro, end)
        initializeStory();
        translationActions.clearTranslations();
        loadedProjectIdRef.current = currentProject.id;
        setAssetsLoadedFor(currentProject.id);
        console.log('[App] >>> Default story initialized for untitled project');
      } else if (!isNewUntitledProject) {
        // This is an existing saved project - load its data
        console.log('[App] >>> REPLACING state with loaded project data');
        // Mirror the "switching" branch: clear the old project's UI and assets
        // so a previously-open project's UI doesn't bleed into the new one.
        resetProjectUiRef.current();
        setAssets([]);
        const projectData = loadProjectData(currentProject);
        reportDroppedBeats(
          projectData.droppedBeats,
          (currentProject.story as any)?.beats || [],
          projectData.beats,
        );
        console.log('[App] >>> Loaded data:', {
          title: projectData.title,
          beats: projectData.beats.length,
          connections: projectData.connections?.length || 0,
          characters: projectData.characters?.length || 0,
          clusters: projectData.clusters?.length || 0,
          containerBeatPositions: projectData.containerBeatPositions?.length || 0
        });

        actionsRef.current.loadStoryData({
          title: projectData.title,
          author: projectData.author,
          beats: projectData.beats,
          connections: projectData.connections || [],
          story: currentProject.story,
          settings: projectData.settings,
          environment: projectData.environment,
          characters: projectData.characters,
          clusters: projectData.clusters,
          containerBeatPositions: projectData.containerBeatPositions || []
        });

        // Immediately update refs to prevent syncProjectData from reading stale data
        beatsRef.current = projectData.beats;
        connectionsRef.current = projectData.connections || [];
        clustersRef.current = projectData.clusters || [];
        containerBeatPositionsRef.current = projectData.containerBeatPositions || [];

        setCharacters(projectData.characters || []);
        {
          const persistedPalette = (projectData as any).emotionPalette as EmotionDefinition[] | undefined;
          setEmotionPalette(
            Array.isArray(persistedPalette) && persistedPalette.length > 0
              ? persistedPalette.map((e) => ({ ...e }))
              : DEFAULT_EMOTION_PALETTE.map((e) => ({ ...e })),
          );
          const persistedMods = (projectData as any).traitModulations as TraitEmotionWeight[] | undefined;
          setTraitModulations(
            Array.isArray(persistedMods)
              ? persistedMods.map((m) => ({ ...m }))
              : DEFAULT_TRAIT_MODULATIONS.map((m) => ({ ...m })),
          );
        }
        if (projectData.settings) {
          actionsRef.current.updateSettings(projectData.settings);
        }

        // Load assets from storage using HybridStorageAdapter (falls back to filesystem for directory projects)
        const loadAssets = async () => {
          let uiAssets: Asset[] = [];

          try {
            console.log('[App] >>> Loading assets for project:', currentProject.id);
            const storage = getStorageAdapter();
            await storage.initialize();
            console.log('[App] >>> HybridStorageAdapter initialized');

            // listAssets returns metadata only, we need to load blobs separately
            const assetInfoList = await storage.listAssets(currentProject.id);
            console.log('[App] >>> Found', assetInfoList.length, 'assets in storage');

            for (const assetInfo of assetInfoList) {
              // Load the actual blob from storage (respects hybrid storage routing)
              const blob = await storage.loadAsset(assetInfo.id);
              if (blob) {
                const url = URL.createObjectURL(blob);
                uiAssets.push({
                  id: assetInfo.id,
                  name: assetInfo.filename,
                  type: assetInfo.mimeType.startsWith('image/') ? 'image' :
                        assetInfo.mimeType.startsWith('audio/') ? 'audio' :
                        assetInfo.mimeType.startsWith('video/') ? 'video' :
                        assetInfo.mimeType.includes('font') ? 'font' : 'image',
                  subType: (assetInfo as { subType?: Asset['subType'] }).subType,
                  url,
                  size: assetInfo.size,
                  uploadedAt: new Date(assetInfo.uploadedAt),
                  // Phase 3.3 — carry variants from the metadata bag
                  // into the top-level Asset.variants field the UI and
                  // resolver consume. Absent → no override (unchanged
                  // behavior).
                  ...(Array.isArray((assetInfo as any).metadata?.variants) &&
                  (assetInfo as any).metadata.variants.length > 0
                    ? { variants: (assetInfo as any).metadata.variants }
                    : {}),
                });
                console.log('[App] >>> Asset loaded:', assetInfo.filename, '(location:', assetInfo.location, ')');
              } else {
                console.warn('[App] >>> Could not load blob for asset:', assetInfo.filename);
              }
            }

            console.log('[App] >>> Total assets loaded from IndexedDB:', uiAssets.length);
          } catch (err) {
            console.error('[App] >>> Error loading assets from IndexedDB:', err);
            // Fallback: load assets directly from filesystem for directory projects
            if (projectFormat === 'directory' && projectPath) {
              console.log('[App] >>> Falling back to direct filesystem asset loading');
              uiAssets = await loadAssetsFromDirectory(projectPath);
            }
          }

          setAssets(uiAssets);
          setAssetsLoadedFor(currentProject.id);
          console.log('[App] >>> Total assets loaded:', uiAssets.length);

          // CRITICAL: Reconstruct character image URLs from asset IDs
          // Characters were saved with asset IDs, but blob URLs are invalid after reload
          if (uiAssets.length > 0 && projectData.characters && projectData.characters.length > 0) {
            const assetUrlMap = new Map(uiAssets.map(a => [a.id, a.url]));
            console.log('[App] >>> Reconstructing character URLs, asset map size:', assetUrlMap.size);
            const updatedCharacters = projectData.characters.map((char: any) => {
              // Update default image
              const defaultAssetId = char.visual?.defaultAssetId;
              const defaultUrl = defaultAssetId ? assetUrlMap.get(defaultAssetId) : null;

              // Update state images
              const updatedStates = (char.states || []).map((state: any) => {
                const stateAssetId = state.visual?.assetId;
                const stateUrl = stateAssetId ? assetUrlMap.get(stateAssetId) : null;
                return {
                  ...state,
                  visual: {
                    ...state.visual,
                    image: stateUrl || state.visual?.image
                  }
                };
              });

              // Update spritesheet URL
              const spriteSheet = char.visual?.spriteSheet;
              let updatedSpriteSheet = spriteSheet;
              if (spriteSheet?.assetId) {
                const ssUrl = assetUrlMap.get(spriteSheet.assetId);
                if (ssUrl) {
                  updatedSpriteSheet = { ...spriteSheet, url: ssUrl };
                }
              }

              // Update inventory icons
              const updatedInventory = (char.inventory || []).map((item: any) => {
                if (item.assetId) {
                  const iconUrl = assetUrlMap.get(item.assetId);
                  if (iconUrl) {
                    return { ...item, icon: iconUrl };
                  }
                }
                return item;
              });

              return {
                ...char,
                visual: {
                  ...char.visual,
                  defaultImage: defaultUrl || char.visual?.defaultImage,
                  ...(updatedSpriteSheet ? { spriteSheet: updatedSpriteSheet } : {})
                },
                states: updatedStates,
                inventory: updatedInventory
              };
            });

            setCharacters(updatedCharacters);
            console.log('[App] >>> Character URLs reconstructed from assets');
          }
        };
        loadAssets();

        // Restore global settings from project (if saved); reset to pristine
        // defaults otherwise so the previous project's theme can't bleed in.
        if (currentProject.globalSettings) {
          console.log('[App] >>> Restoring globalSettings from project');
          notifyIfCorrupted(currentProject);
          setGlobalSettings(normalizeGlobalSettings(currentProject.globalSettings));
          applyProjectAIDefaults(currentProject.globalSettings);
        } else {
          console.log('[App] >>> Project has no globalSettings — resetting to defaults');
          setGlobalSettings(normalizeGlobalSettings(undefined));
        }

        // ALWAYS set theme ID from project (clear if undefined to prevent bleed between projects)
        console.log('[App] >>> Setting themeId from project:', currentProject.themeId || '(none)');
        setCurrentThemeId(currentProject.themeId);
        restoreGenerationReviewFrom(currentProject);

        // Load translations from project
        // Always run sync to detect NEW strings (from added beats) and orphaned
        // strings (from deleted beats). But for directory projects, clean false
        // stale markers afterward — the extraction logic may produce slightly
        // different text for existing strings, causing false positives.
        if (currentProject.translations?.length) {
          const isDirectoryProject = !!(currentProject as any).directoryPath;
          const isGitResetReload = resumeAutoSaveAfterLoadRef.current;
          const translations = currentProject.translations;
          const manifest = currentProject.translationManifest;

          // Run sync to detect new/stale/orphaned strings (updates _sourceSnapshot).
          // Skip sync after git-reset: source and translations are from the same
          // commit, so they're already in sync. Running sync would modify
          // _sourceSnapshot and statuses, causing the translation files to be
          // re-dirtied on the next save.
          if (isGitResetReload) {
            translationActions.loadTranslations(translations, manifest);
          } else {
            const projectData = {
              project: {
                ...currentProject,
                story: currentProject.story,
              },
            };
            translationActions.loadTranslations(translations, manifest, projectData);
          }

          // Persist updated _sourceSnapshot to disk so sync doesn't re-detect
          // the same "new" strings on every load. The sync updates the snapshot
          // in memory but this is lost unless we trigger a save.
          // Skip after git-reset reload: source and translations are from the
          // same commit, so the snapshot doesn't need updating. Writing here
          // would re-dirty translation files that were just reverted.
          if (isDirectoryProject && !isGitResetReload) {
            setTimeout(() => {
              markChanged();
              saveNow();
              console.log('[App] >>> Persisted translation sync (updated _sourceSnapshot)');
            }, 1000);
          }
          console.log('[App] >>> Loaded', translations.length, 'translation(s)', isGitResetReload ? '(no sync — git reset)' : 'with sync');
          translationsLoadedForRef.current = currentProject.id;
        } else {
          translationActions.clearTranslations();
          translationsLoadedForRef.current = currentProject.id;
        }

        // Derive untitled-ness from the loaded row, same as the
        // project-switch branch: untitled rows persist real work now
        // (restored auto-save), so "loaded from storage" no longer
        // implies "named".
        setIsUntitledProject(currentProject.name === 'Untitled Project');
        loadedProjectIdRef.current = currentProject.id;
        uiRestorePendingRef.current = currentProject.id;
        console.log('[App] >>> isUntitledProject set to:', currentProject.name === 'Untitled Project');
        // Unify the two Empty doors (eval §2.1 #3): a dialog-created project
        // used to load as a BLANK grid while the scratch path got the
        // 3-beat starter. Born-this-session + zero beats = fresh creation →
        // seed the starter story; the title stays the name the author typed.
        if (beatsRef.current.length === 0 && isProjectNew(currentProject.id)) {
          console.log('[App] >>> Seeding starter story into fresh named project');
          initializeStory();
          actions.setTitle(currentProject.name);
        }

      }
    } catch (error) {
      console.error('[App] >>> FAILED to load project:', error);
      notify.error('Could not load the project.', { detail: errorMessage(error) });
    }

    // Resume auto-save if it was paused by the git-reset handler.
    // By this point all refs (beatsRef, connectionsRef, etc.) are updated
    // from the new project data, so auto-save will write correct state.
    if (resumeAutoSaveAfterLoadRef.current) {
      resumeAutoSaveAfterLoadRef.current = false;
      resumeAutoSave();
      console.log('[App] >>> Auto-save resumed after git-reset reload');
    }

    console.log('[App] >>> LOAD EFFECT completed');
    console.log('[App] ==========================================');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentProject, setIsUntitledProject, updateMetadata, updateStory, initializeStory, resumeAutoSave]);

  // Handler functions
  // Reads the selection through a ref: it changes with every edit of the
  // selected beat, and a new handler here reached every flowchart node
  // (all of them re-rendered on each keystroke in large projects).
  const selectedBeatForSelectRef = useRef(selectedBeat);
  selectedBeatForSelectRef.current = selectedBeat;
  const handleBeatSelect = useCallback((beat: Beat) => {
    const selectedBeat = selectedBeatForSelectRef.current;
    // If selecting the same beat but with updated _version (e.g., after merge),
    // force re-render by clearing first, then setting in next tick
    if (selectedBeat?.id === beat.id && (beat as any)._version !== (selectedBeat as any)?._version) {
      console.log('[App] Beat version changed, forcing re-render:', (selectedBeat as any)?._version, '->', (beat as any)._version);
      setSelectedBeat(null);
      // Use setTimeout to ensure React processes the null state before setting the new beat
      setTimeout(() => setSelectedBeat(beat), 0);
    } else {
      setSelectedBeat(beat);
    }
  }, []);

  const handleClusterSelect = useCallback((cluster: Cluster | null) => {
    setSelectedCluster(cluster);
  }, []);

  const handleBeatUpdate = useCallback((beatId: string, updates: Partial<Beat>, before?: Record<string, any>) => {
    const currentBeat = state.beats.find(b => b.id === beatId);
    if (!currentBeat) return;

    // The Properties panel writes its edit onto the beat first and sends how
    // the beat was: undo restores that (fields + parameters), redo the beat
    // as it is now. Snapshotting the already-edited beat made Undo a no-op.
    if (before) {
      const { _version: _v, ...after } = beatSnapshot(currentBeat);
      void _v;
      const same = (a: any, b: any) => JSON.stringify(a, mapsAsEntries) === JSON.stringify(b, mapsAsEntries);
      const changed = Object.keys(after).filter(k => !same(after[k], before[k]));
      if (changed.length === 0) return;
      const pick = (from: Record<string, any>) => Object.fromEntries([...changed, 'parameters'].filter(k => k in from).map(k => [k, from[k]]));
      getCommandManager().execute(new UpdateBeatCommand(beatId, pick(before), pick(after), stableMutations.current));
      if (selectedBeat?.id === beatId) setSelectedBeat(currentBeat);
      markChanged();
      return;
    }

    // Snapshot current values for the fields being updated (for undo)
    // structuredClone preserves Map, Set, Date etc. unlike JSON.parse(JSON.stringify())
    const oldValues: Record<string, any> = {};
    for (const key of Object.keys(updates)) {
      // A Beat keeps its parameters behind getParameters() — there is no
      // `parameters` field, so reading it snapshotted `undefined` and undoing
      // any parameter edit did nothing.
      const val = key === 'parameters' && typeof (currentBeat as any).getParameters === 'function'
        ? (currentBeat as any).getParameters()
        : (currentBeat as any)[key];
      oldValues[key] = (val && typeof val === 'object') ? structuredClone(val) : val;
    }

    const cmd = new UpdateBeatCommand(
      beatId,
      oldValues,
      updates as any,
      stableMutations.current
    );
    getCommandManager().execute(cmd);

    // Update selectedBeat for immediate UI feedback
    if (selectedBeat?.id === beatId) {
      const updatedBeat = state.beats.find(b => b.id === beatId);
      if (updatedBeat) {
        setSelectedBeat(updatedBeat);
      }
    }
    markChanged();
  }, [state.beats, selectedBeat, markChanged]);

  /**
   * Several beats changed at once, as one undo step (the Script view's
   * Update from Markdown). Same snapshot rule as handleBeatUpdate.
   */
  const handleBeatsUpdate = useCallback((edits: Array<{ beatId: string; updates: Partial<Beat> }>, description: string) => {
    const cmds = edits.flatMap(({ beatId, updates }) => {
      const currentBeat = state.beats.find(b => b.id === beatId);
      if (!currentBeat) return [];
      const oldValues: Record<string, any> = {};
      for (const key of Object.keys(updates)) {
        const val = key === 'parameters' && typeof (currentBeat as any).getParameters === 'function'
          ? (currentBeat as any).getParameters()
          : (currentBeat as any)[key];
        oldValues[key] = (val && typeof val === 'object') ? structuredClone(val) : val;
      }
      return [new UpdateBeatCommand(beatId, oldValues, updates as any, stableMutations.current)];
    });
    if (cmds.length === 0) return;
    getCommandManager().execute(cmds.length === 1 ? cmds[0] : new BatchCommand(cmds, description));
    markChanged();
  }, [state.beats, markChanged]);

  /**
   * Change a beat into another type (Inspector ▸ Change type): same id, its
   * text and links carried across (utils/changeBeatType). Undoable; the
   * notice names what the new type couldn't keep.
   */
  const handleChangeBeatType = useCallback(async (beatId: string, type: string) => {
    const before = state.beats.find(b => b.id === beatId);
    if (!before || before.type === type) return;
    let result: ReturnType<typeof changeBeatType>;
    try {
      result = changeBeatType(before, type, { width: projectSettings?.width || 1024, height: projectSettings?.height || 768 });
    } catch (e) {
      notify.error(`Could not change "${before.name || before.id}" into ${beatTypeLabel(type)}.`, { detail: errorMessage(e) });
      return;
    }
    const cmd = new ReplaceBeatCommand(before, result.beat, stableMutations.current);
    await getCommandManager().execute(cmd);
    markChanged();
    notify.success(`"${before.name || before.id}" is now ${beatTypeLabel(type)}.`, {
      detail: result.losses.length ? `Not kept: ${result.losses.join('; ')}. Undo brings it back.` : undefined,
      action: undoCommandAction(cmd),
      ...(result.losses.length ? { durationMs: 12000 } : {}),
    });
  }, [state.beats, markChanged, projectSettings]);

  // Handle bulk transformation changes - force UI refresh for affected beats
  const handleTransformationChangesApplied = useCallback((affectedBeatIds: string[]) => {
    console.log('[App] Transformation changes applied to beats:', affectedBeatIds);
    markChanged();

    // Force refresh of selected beat if it was affected
    if (selectedBeat && affectedBeatIds.includes(selectedBeat.id)) {
      const updatedBeat = state.beats.find(b => b.id === selectedBeat.id);
      if (updatedBeat) {
        // Force re-render by clearing and re-setting
        setSelectedBeat(null);
        setTimeout(() => setSelectedBeat(updatedBeat), 0);
      }
    }
  }, [selectedBeat, state.beats, markChanged]);

  // Handle command operations (execute, undo, redo) - refresh UI after any beat changes
  const handleCommandExecuted = useCallback((type: 'execute' | 'undo' | 'redo') => {
    console.log(`[App] Command ${type} executed`);

    // All command operations modify state and should trigger save
    markChanged();

    // Force visual editor to refresh by incrementing the key
    // This ensures the editor re-reads the beat data even if the object reference hasn't changed
    setBeatRefreshKey(k => k + 1);
  }, [markChanged]);

  // Refs to access current values in the refresh effect without adding dependencies
  const selectedBeatRef = useRef(selectedBeat);
  selectedBeatRef.current = selectedBeat;
  const beatsForRefreshRef = useRef(state.beats);
  beatsForRefreshRef.current = state.beats;

  // Force selectedBeat refresh when beatRefreshKey changes (after undo/redo)
  // This runs after React has processed the state update from the command
  useEffect(() => {
    if (beatRefreshKey > 0 && selectedBeatRef.current) {
      const beatId = selectedBeatRef.current.id;
      // Find the beat in the updated state and force a re-selection
      const freshBeat = beatsForRefreshRef.current.find(b => b.id === beatId);
      if (freshBeat) {
        // Clear and restore to force all dependent components to re-read the beat
        setSelectedBeat(null);
        // Use requestAnimationFrame to ensure the null state is painted first
        requestAnimationFrame(() => {
          setSelectedBeat(freshBeat);
        });
      }
    }
  }, [beatRefreshKey]);

  // Advisory editing locks — acquire/release when selected beat changes
  const prevLockedBeatRef = useRef<string | null>(null);
  useEffect(() => {
    if (!vcs || !vcs.initialized || vcs.type !== 'git' || !vcs.projectPath) return;

    const prevBeatId = prevLockedBeatRef.current;
    const newBeatId = selectedBeat?.id ?? null;

    // Release previous lock
    if (prevBeatId && prevBeatId !== newBeatId) {
      vcs.releaseEditingLock(prevBeatId);
    }
    // Acquire new lock
    if (newBeatId && newBeatId !== prevBeatId) {
      const beatName = selectedBeat?.name || selectedBeat?.type || newBeatId;
      vcs.acquireEditingLock(newBeatId, String(beatName));
    }
    prevLockedBeatRef.current = newBeatId;

    // On unmount, release all locks
    return () => {
      if (prevLockedBeatRef.current) {
        vcs.releaseAllEditingLocks();
        prevLockedBeatRef.current = null;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBeat?.id, vcs?.initialized, vcs?.type, vcs?.projectPath]);

  // Command manager hook - provides global Ctrl+Z/Ctrl+Shift+Z keyboard shortcuts for undo/redo
  // Must be called after handleCommandExecuted is defined
  const { undo: undoStoryCommand, redo: redoStoryCommand } = useCommandManager({
    onCommandExecuted: handleCommandExecuted,
  });

  // Edit → Undo/Redo from the Electron menu bar. Same split as the ⌘Z
  // keystroke in useCommandManager: a focused text field keeps its native
  // undo (the old 'undo' role behavior); anything else undoes the story.
  useEffect(() => {
    const api = window.electronAPI;
    if (!api?.onMenuUndo || !api?.onMenuRedo) return;
    const isEditable = () => {
      const el = document.activeElement as HTMLElement | null;
      return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
    };
    const offUndo = api.onMenuUndo(() => {
      if (isEditable()) { document.execCommand('undo'); return; }
      void undoStoryCommand();
    });
    const offRedo = api.onMenuRedo(() => {
      if (isEditable()) { document.execCommand('redo'); return; }
      void redoStoryCommand();
    });
    return () => { offUndo(); offRedo(); };
  }, [undoStoryCommand, redoStoryCommand]);

  /** One sentence for delete confirms naming what would break — links from
   *  OTHER beats' choices/dialog nodes/targets into the doomed set. */
  const describeDeleteImpact = useCallback((beatIds: string[]): string | null => {
    const idSet = new Set(beatIds);
    const serialized = state.beats.map((b: any) => (typeof b.toJSON === 'function' ? b.toJSON() : b));
    const inbound = dedupeLinks(storyLinksOf({ beats: serialized }))
      .filter(l => idSet.has(l.target) && !idSet.has(l.source));
    if (!inbound.length) return null;
    const sources = new Set(inbound.map(l => l.source));
    const links = inbound.length === 1 ? '1 link' : `${inbound.length} links`;
    const beatsTxt = sources.size === 1 ? '1 other beat' : `${sources.size} other beats`;
    return `${links} in ${beatsTxt} point${inbound.length === 1 ? 's' : ''} here and will break.`;
  }, [state.beats]);

  const handleBeatDelete = useCallback((beatId: string) => {
    const beatToDelete = state.beats.find(b => b.id === beatId);
    if (!beatToDelete) return;

    const cmd = new DeleteBeatCommand(beatToDelete, stableMutations.current);
    // Notice bound to THIS command once it is recorded (execute records
    // after its async work) — "Deleted X · Undo" replaces confirm-first.
    void getCommandManager().execute(cmd).then(() =>
      notify.success(`Deleted "${beatToDelete.name || beatId}".`, { action: undoCommandAction(cmd) }),
    );
    setSelectedBeat(null);
    markChanged();
    reportBrokenLinksAfterDelete(state.beats.filter(b => b.id !== beatId));
  }, [state.beats, markChanged, reportBrokenLinksAfterDelete]);

  const handleBeatAdd = useCallback((type: string, position: { x: number; y: number }, cluster?: { clusterId: string; x: number; y: number }) => {
    // addBeat creates AND adds to state in one step, so we record the command
    // without executing it (the beat is already in state)
    const newBeat = actions.addBeat(type, position);
    const cmd = new AddBeatCommand(newBeat, stableMutations.current);
    getCommandManager().pushWithoutExecute(cmd);
    // Palette drop landed inside an expanded cluster: the beat is born a
    // member, positioned at the drop point (content-relative coords).
    if (cluster) {
      actions.moveBeatToCluster?.(newBeat.id, cluster.clusterId);
      actions.moveBeatInContainer?.(newBeat.id, cluster.clusterId, cluster.x, cluster.y);
    }
    setSelectedBeat(newBeat);
    markChanged();
    // For the flowchart's "link to a new beat": it links to the beat just made.
    return newBeat;
  }, [actions, markChanged]);

  // ---- Generation review: apply / skip / apply-all-safe / dismiss ----------

  /** Append to the project's AI edits ledger (persisted with the project). */
  const recordAIEdits = useCallback((entries: NewAIEditEntry[]) => {
    if (entries.length === 0) return;
    aiEditsRef.current = appendAIEdits(aiEditsRef.current, entries);
    setAiEditsTick(t => t + 1);
    markChanged();
  }, [markChanged]);

  /** An undone proposal comes back: status open again, row and proposal restored. */
  const reopenProposal = useCallback((proposal: FixProposal) => {
    const review = generationReviewRef.current;
    if (review) {
      const status = { ...review.status }; delete status[proposal.findingId];
      setGenerationReview({ ...review, status });
    }
    const finding = review?.findings.find(f => f.id === proposal.findingId);
    const row = finding?.kind === 'missing-target'
      ? { sourceBeatId: finding.beatId, sourceBeatName: finding.beatName, target: finding.targetId } : null;
    setImportIssues(prev => {
      const base = prev ?? { brokenTargets: [], otherErrors: [], beatIds: state.beats.map(b => b.id), proposals: [] };
      const proposals = (base.proposals ?? []).some(p => p.id === proposal.id) ? base.proposals! : [...(base.proposals ?? []), proposal];
      const brokenTargets = row && !base.brokenTargets.some(b => b.sourceBeatId === row.sourceBeatId && b.target === row.target)
        ? [...base.brokenTargets, row] : base.brokenTargets;
      return { ...base, proposals, brokenTargets };
    });
  }, [setGenerationReview, state.beats]);

  /** Mark a finding in the persisted review and drop its proposal from the banner. */
  const settleProposal = useCallback((proposal: FixProposal, status: 'applied' | 'skipped') => {
    const review = generationReviewRef.current;
    if (review) setGenerationReview({ ...review, status: { ...review.status, [proposal.findingId]: status } });
    // A retarget that was applied also settles the broken-link row it came
    // from (the row is keyed by the OLD target, which still does not exist).
    const finding = review?.findings.find(f => f.id === proposal.findingId);
    const settledRow = status === 'applied' && finding?.kind === 'missing-target'
      ? { sourceBeatId: finding.beatId, target: finding.targetId } : null;
    setImportIssues(prev => {
      if (!prev) return prev;
      const proposals = (prev.proposals ?? []).filter(p => p.id !== proposal.id);
      const brokenTargets = settledRow
        ? prev.brokenTargets.filter(b => !(b.sourceBeatId === settledRow.sourceBeatId && b.target === settledRow.target))
        : prev.brokenTargets;
      const remaining = brokenTargets.length + prev.otherErrors.length + proposals.length;
      return remaining ? { ...prev, proposals, brokenTargets } : null;
    });
  }, [setGenerationReview]);

  /** The command for one proposal against the LIVE beat, or null when the beat is gone. */
  const proposalCommand = useCallback((proposal: FixProposal): ApplyFixProposalCommand | null => {
    const beat = state.beats.find(b => b.id === proposal.beatId);
    if (!beat) return null;
    const params = typeof (beat as any).getParameters === 'function' ? (beat as any).getParameters() : {};
    const plan = planBeatEdit({ type: beat.type, name: beat.name, parameters: params ?? {}, connections: (beat as any).connections }, proposal.path, proposal.value);
    return new ApplyFixProposalCommand(
      proposal.id, proposal.beatId, plan.prev, plan.next, proposal.description, stableMutations.current, undefined,
      { onUndo: () => reopenProposal(proposal), onRedo: () => settleProposal(proposal, 'applied') },
    );
  }, [state.beats, reopenProposal, settleProposal]);

  /**
   * After any applied fix, re-analyse the story as it now stands and drop
   * banner rows whose finding is gone — a retarget that also made an
   * ending reachable should clear the "unreachable" row too, not leave it
   * for the author to wonder about. Rows are keyed by finding id, so the
   * comparison is exact.
   */
  const pruneResolvedFindings = useCallback(() => {
    const beats = state.beats.map((b: any) => (typeof b.toJSON === 'function' ? b.toJSON() : b));
    const live = new Set(analyzeStoryFindings({ beats, variables: (globalSettingsRef.current ?? globalSettings)?.variables, roles: (globalSettingsRef.current ?? globalSettings)?.roles, characters }).map(f => f.id));
    setImportIssues(prev => {
      if (!prev) return prev;
      const findings = (prev.findings ?? []).filter(f => live.has(f.id));
      const proposals = (prev.proposals ?? []).filter(p => live.has(p.findingId));
      const brokenTargets = prev.brokenTargets.filter(b => [...live].some(id => id.startsWith(`missing-target:${b.sourceBeatId}:${b.target}:`)));
      const remaining = brokenTargets.length + prev.otherErrors.length + proposals.length + findings.length;
      return remaining ? { ...prev, findings, proposals, brokenTargets } : null;
    });
  }, [state.beats, globalSettings, characters]);

  const handleApplyProposal = useCallback(async (proposal: FixProposal) => {
    const cmd = proposalCommand(proposal);
    if (!cmd) { settleProposal(proposal, 'skipped'); return; }
    await getCommandManager().execute(cmd);
    settleProposal(proposal, 'applied');
    recordAIEdits([reviewProposalEntry(proposal, 'accepted')]);
    pruneResolvedFindings();
    markChanged();
  }, [proposalCommand, settleProposal, markChanged, pruneResolvedFindings, recordAIEdits]);

  const handleSkipProposal = useCallback((proposal: FixProposal) => {
    settleProposal(proposal, 'skipped');
    recordAIEdits([reviewProposalEntry(proposal, 'skipped')]);
    markChanged();
  }, [settleProposal, markChanged, recordAIEdits]);

  /** Every 'safe' proposal as ONE undo entry. */
  const handleApplyAllSafe = useCallback(async () => {
    const safe = (importIssues?.proposals ?? []).filter(p => p.confidence === 'safe');
    const pairs = safe.map(p => ({ p, cmd: proposalCommand(p) }));
    const cmds = pairs.map(x => x.cmd).filter((c): c is ApplyFixProposalCommand => !!c);
    if (cmds.length > 0) {
      await getCommandManager().execute(new BatchCommand(cmds, `Apply ${cmds.length} safe fix${cmds.length === 1 ? '' : 'es'}`));
    }
    for (const { p, cmd } of pairs) settleProposal(p, cmd ? 'applied' : 'skipped');
    recordAIEdits(pairs.map(({ p, cmd }) => reviewProposalEntry(p, cmd ? 'accepted' : 'skipped')));
    pruneResolvedFindings();
    markChanged();
  }, [importIssues, proposalCommand, settleProposal, markChanged, pruneResolvedFindings, recordAIEdits]);

  // ---- "Ask AI for a fix": one finding → small model call → checked by code → diff → accept ----

  const handleCancelAIFix = useCallback(() => {
    aiFixAbortRef.current?.abort();
    aiFixAbortRef.current = null;
    setAiFix(null);
  }, []);

  const handleAskAI = useCallback(async (finding: GenerationFinding) => {
    aiFixAbortRef.current?.abort();
    const controller = new AbortController();
    aiFixAbortRef.current = controller;
    setAiFix({ findingId: finding.id, status: 'loading' });
    try {
      const validator = getAIValidator();
      await validator.ensureSchemaLoaded();
      const beats = state.beats.map((b: any) => (typeof b.toJSON === 'function' ? b.toJSON() : b));
      const ctx = { story: { beats, variables: (globalSettingsRef.current ?? globalSettings)?.variables, roles: (globalSettingsRef.current ?? globalSettings)?.roles, characters }, schema: validator.getSchema() };
      const result = await requestAIFix(
        finding, ctx,
        (sys, user, signal) => getAIService().completeTurn(sys, user, { maxTokens: 4000, signal }),
        controller.signal,
      );
      if (controller.signal.aborted) return;
      if (result.ok) setAiFix({ findingId: finding.id, status: 'ready', suggestion: result.suggestion });
      else setAiFix({ findingId: finding.id, status: 'error', error: result.rationale ? `${result.reason} (AI: ${result.rationale})` : result.reason });
    } catch (err) {
      if (controller.signal.aborted) return;
      setAiFix({ findingId: finding.id, status: 'error', error: err instanceof Error ? err.message : String(err) });
    } finally {
      if (aiFixAbortRef.current === controller) aiFixAbortRef.current = null;
    }
  }, [state.beats, globalSettings, characters]);

  const handleRejectAIFix = useCallback(() => {
    if (aiFix?.status === 'ready' && aiFix.suggestion) recordAIEdits(aiFixRejectedEntries(aiFix.suggestion));
    setAiFix(null);
  }, [aiFix, recordAIEdits]);

  /** Accept: every AI edit as ONE undo entry; the finding is settled and the edits recorded in the review. */
  const handleAcceptAIFix = useCallback(async () => {
    const suggestion = aiFix?.status === 'ready' ? aiFix.suggestion : undefined;
    if (!suggestion) return;
    const cmds = suggestion.edits.map(e => proposalCommand(e)).filter((c): c is ApplyFixProposalCommand => !!c);
    if (cmds.length === 0) { setAiFix({ findingId: suggestion.findingId, status: 'error', error: 'The beats to edit are no longer in the story.' }); return; }
    await getCommandManager().execute(new BatchCommand(cmds, `AI fix: ${suggestion.edits.length === 1 ? '1 edit' : `${suggestion.edits.length} edits`}`));
    const review = generationReviewRef.current;
    if (review) {
      setGenerationReview({
        ...review,
        proposals: [...review.proposals.filter(p => !suggestion.edits.some(e => e.id === p.id)), ...suggestion.edits],
        status: { ...review.status, [suggestion.findingId]: 'applied' },
      });
    }
    const finding = review?.findings.find(f => f.id === suggestion.findingId);
    setImportIssues(prev => {
      if (!prev) return prev;
      const findings = (prev.findings ?? []).filter(f => f.id !== suggestion.findingId);
      const brokenTargets = finding?.kind === 'missing-target'
        ? prev.brokenTargets.filter(b => !(b.sourceBeatId === finding.beatId && b.target === finding.targetId))
        : prev.brokenTargets;
      const remaining = brokenTargets.length + prev.otherErrors.length + (prev.proposals?.length ?? 0) + findings.length;
      return remaining ? { ...prev, findings, brokenTargets } : null;
    });
    recordAIEdits(suggestion.edits.map(e => reviewProposalEntry(e, 'accepted')));
    setAiFix(null);
    pruneResolvedFindings();
    markChanged();
  }, [aiFix, proposalCommand, setGenerationReview, markChanged, pruneResolvedFindings, recordAIEdits]);

  // AI Story Logic in the Debug window: results are saved with the project;
  // a fix the author accepted there is applied here, as one undo step.
  useEffect(() => debugWindowManager.subscribeToStoryLogic(async (evt) => {
    // Results and fixes from a check about another project (the window was
    // still on it when the author switched) must not land in this one.
    const openId = currentProjectRef2.current?.id;
    if (evt.projectId && openId && evt.projectId !== openId) {
      console.warn('[App] Ignored Story Logic', evt.kind, 'for project', evt.projectId, '(open:', openId, ')');
      if (evt.kind === 'fix') debugWindowManager.sendFixResult(evt.suggestion.findingId, false, 'That fix was for another project.');
      return;
    }
    if (evt.kind === 'save') {
      storyLogicRef.current = evt.store;
      markChanged();
      return;
    }
    const { suggestion, decision } = evt;
    recordAIEdits(storyLogicFixEntries(suggestion, decision));
    if (decision !== 'accepted') return;
    const cmds = suggestion.edits.map(e => proposalCommand(e)).filter((c): c is ApplyFixProposalCommand => !!c);
    if (cmds.length === 0) {
      debugWindowManager.sendFixResult(suggestion.findingId, false, 'The beats to edit are no longer in the story.');
      return;
    }
    await getCommandManager().execute(new BatchCommand(cmds, `Story Logic fix: ${cmds.length === 1 ? '1 edit' : `${cmds.length} edits`}`));
    markChanged();
    debugWindowManager.sendFixResult(suggestion.findingId, true);
  }), [proposalCommand, recordAIEdits, markChanged]);

  const handleDismissImportIssues = useCallback(() => {
    setAiFix(null);
    setImportIssues(null);
    const review = generationReviewRef.current;
    if (review && !review.dismissedAt) {
      setGenerationReview({ ...review, dismissedAt: new Date().toISOString() });
      markChanged();
    }
  }, [setGenerationReview, markChanged]);

  /**
   * Cluster membership change with a landing spot — drag into / out of /
   * between clusters and the ⏏ eject button all go through here, so each is
   * ONE undo entry that restores membership and position together.
   */
  const handleBeatReparent = useCallback((beatId: string, to: { clusterId: string | null; x: number; y: number }) => {
    const beat = state.beats.find(b => b.id === beatId);
    if (!beat) return;
    const from = beat.cluster
      ? { clusterId: beat.cluster, ...containerSlotFor(beatId, beat.cluster, state.beats, state.containerBeatPositions ?? []) }
      : { clusterId: null, x: beat.x || 0, y: beat.y || 0 };
    if (from.clusterId === to.clusterId && from.x === to.x && from.y === to.y) return;
    getCommandManager().execute(new ReparentBeatCommand(beatId, from, to, stableMutations.current));
    markChanged();
  }, [state.beats, state.containerBeatPositions, markChanged]);

  /** ⏏ / sidebar "take out of cluster": lands the beat just right of its frame. */
  const ejectBeat = useCallback((beatId: string) => {
    const beat = state.beats.find(b => b.id === beatId);
    if (!beat?.cluster) return;
    const cluster = state.clusters.find(c => c.id === beat.cluster);
    const content = containerSlotFor(beatId, beat.cluster, state.beats, state.containerBeatPositions ?? []);
    const landing = cluster ? ejectPosition(cluster, content) : { x: beat.x || 0, y: beat.y || 0 };
    handleBeatReparent(beatId, { clusterId: null, ...landing });
  }, [state.beats, state.clusters, state.containerBeatPositions, handleBeatReparent]);

  const handleBeatMove = useCallback((beatId: string, position: { x: number; y: number }) => {
    const currentBeat = state.beats.find(b => b.id === beatId);
    if (!currentBeat) return;

    const oldPos = { x: currentBeat.x || 0, y: currentBeat.y || 0 };
    const cmd = new MoveBeatCommand(beatId, oldPos, position, stableMutations.current);
    getCommandManager().execute(cmd);
  }, [state.beats]);

  // Beat clipboard for copy/paste
  // Serialized snapshots taken at copy time (canvas positions), so later
  // edits or deletes of the originals do not change what gets pasted.
  const [beatClipboard, setBeatClipboard] = useState<any[] | null>(null);

  const handleBeatDuplicate = useCallback((beatId: string) => {
    const beat = state.beats.find(b => b.id === beatId);
    if (!beat) return;

    // Same machinery as multi-duplicate. The old single path copied
    // PARAMETERS only — the connections array and defaultTarget were
    // silently dropped, so param-carried links (dialog choices, condition
    // branches) survived duplication while plain connections vanished:
    // "sometimes has links, sometimes not".
    const { clones } = cloneBeatsForDuplicate([beat], state.beats.map(b => b.id));
    const newBeats = deserializeBeats(clones);
    if (newBeats.length === 0) return;
    actions.mergeBeats(newBeats);
    getCommandManager().pushWithoutExecute(new AddBeatCommand(newBeats[0], stableMutations.current));
    setSelectedBeat(newBeats[0]);
    markChanged();
  }, [actions, state.beats, markChanged]);

  /** A conversation imported as text becomes a NEW Dialog Tree beat — a copy
   *  of the beat it was imported from (layout and settings), never replacing
   *  it, so recovering a lost version can't lose another. One undo step. */
  const handleImportDialogTree = useCallback((fromBeatId: string, tree: any, name: string) => {
    const beat = state.beats.find(b => b.id === fromBeatId);
    if (!beat) return;
    const { clones } = cloneBeatsForDuplicate([beat], state.beats.map(b => b.id));
    if (clones.length === 0) return;
    const clone: any = clones[0];
    clone.name = name;
    clone.parameters = { ...(clone.parameters ?? {}), dialogTree: ensureDialogIds(tree) };
    // The links come from the conversation; the original's would be stale.
    clone.connections = [];
    delete clone.defaultTarget;
    const newBeats = deserializeBeats([clone]);
    if (newBeats.length === 0) return;
    actions.mergeBeats(newBeats);
    getCommandManager().pushWithoutExecute(new AddBeatCommand(newBeats[0], stableMutations.current));
    setSelectedBeat(newBeats[0]);
    markChanged();
    notify.success(`Imported the conversation as a new beat, "${name}". The beat it came from is unchanged.`);
  }, [actions, state.beats, markChanged]);

  /** Multi-beat duplicate: clones the whole selection, keeping the
   *  connections BETWEEN selected beats wired to the copies (and outgoing
   *  links to unselected beats intact). */
  const handleBeatsDuplicate = useCallback((beatIds: string[]) => {
    const idSet = new Set(beatIds);
    const selected = state.beats.filter(b => idSet.has(b.id));
    if (selected.length === 0) return;
    const { clones } = cloneBeatsForDuplicate(selected, state.beats.map(b => b.id));
    const newBeats = deserializeBeats(clones);
    if (newBeats.length === 0) return;
    // mergeBeats appends the instances AND extracts their connections into
    // state in one update (same path the story-merge uses).
    actions.mergeBeats(newBeats);
    // One undoable step for the whole group — the beats are already in
    // state, so record without executing (same pattern as single ⌘D).
    // Without this, multi-duplicate was invisible to undo entirely.
    const dupCommands = newBeats.map(b => new AddBeatCommand(b, stableMutations.current));
    getCommandManager().pushWithoutExecute(
      new BatchCommand(dupCommands, `Duplicate ${newBeats.length} beats`)
    );
    setSelectedBeat(newBeats[0]);
    markChanged();
  }, [actions, state.beats, markChanged]);

  /** Multi-beat delete — one undoable step for the whole selection. */
  const handleBeatsDelete = useCallback((beatIds: string[]) => {
    const idSet = new Set(beatIds);
    const toDelete = state.beats.filter(b => idSet.has(b.id));
    if (toDelete.length === 0) return;
    // One undo step for the whole selection (was one per beat, so ⌘Z
    // restored them one at a time).
    const batch = toDelete.length === 1
      ? new DeleteBeatCommand(toDelete[0], stableMutations.current)
      : new BatchCommand(
          toDelete.map(beat => new DeleteBeatCommand(beat, stableMutations.current)),
          `Delete ${toDelete.length} beats`,
        );
    void getCommandManager().execute(batch).then(() =>
      notify.success(
        toDelete.length === 1 ? `Deleted "${toDelete[0].name || toDelete[0].id}".` : `Deleted ${toDelete.length} beats.`,
        { action: undoCommandAction(batch) },
      ),
    );
    setSelectedBeat(null);
    markChanged();
    reportBrokenLinksAfterDelete(state.beats.filter(b => !idSet.has(b.id)));
  }, [state.beats, markChanged, reportBrokenLinksAfterDelete]);

  /** Copy one or more beats. Every selected beat goes on the clipboard, so
   *  a paste brings back the group with the links between its beats. */
  const handleBeatCopy = useCallback((beatIds: string[]) => {
    const idSet = new Set(beatIds);
    const selected = state.beats.filter(b => idSet.has(b.id));
    if (selected.length === 0) return;
    setBeatClipboard(selected.map(beat => {
      const data = typeof beat.toJSON === 'function' ? beat.toJSON() : JSON.parse(JSON.stringify(beat));
      if (!beat.cluster) return data;
      // A clustered beat's x/y is not where it is drawn: use its slot in the
      // frame, offset by the frame, so the pasted group keeps its shape.
      const cluster = state.clusters.find(c => c.id === beat.cluster);
      const slot = containerSlotFor(beat.id, beat.cluster, state.beats, state.containerBeatPositions ?? []);
      return {
        ...data,
        x: (cluster?.containerPosition.x ?? 0) + slot.x,
        y: (cluster?.containerPosition.y ?? 0) + CLUSTER_HEADER_H + slot.y,
      };
    }));
  }, [state.beats, state.clusters, state.containerBeatPositions]);

  /** Paste the clipboard at a canvas position — one undoable step. The old
   *  path rebuilt a single beat from type + parameters, dropping its plain
   *  connections, and only ever held one beat. */
  const handleBeatPaste = useCallback((position: { x: number; y: number }) => {
    if (!beatClipboard || beatClipboard.length === 0) return;
    const { clones } = cloneBeatsForPaste(beatClipboard, state.beats.map(b => b.id), position);
    const newBeats = deserializeBeats(clones);
    if (newBeats.length === 0) return;
    actions.mergeBeats(newBeats);
    const addCommands = newBeats.map(b => new AddBeatCommand(b, stableMutations.current));
    getCommandManager().pushWithoutExecute(
      addCommands.length === 1 ? addCommands[0] : new BatchCommand(addCommands, `Paste ${newBeats.length} beats`)
    );
    setSelectedBeat(newBeats[0]);
    markChanged();
  }, [actions, beatClipboard, state.beats, markChanged]);

  /** Tools ▸ Recently deleted beats: back under their own ids (links into
   *  them work again), one undoable step. */
  const handleRestoreDeletedBeats = useCallback(async (rows: DeletedBeat[]) => {
    const have = new Set(state.beats.map(b => b.id));
    const back = rows.filter(r => !have.has(r.beatId));
    const newBeats = deserializeBeats(back.map(r => JSON.parse(JSON.stringify(r.beat))));
    if (newBeats.length === 0) return;
    actions.mergeBeats(newBeats);
    const addCommands = newBeats.map(b => new AddBeatCommand(b, stableMutations.current));
    getCommandManager().pushWithoutExecute(
      addCommands.length === 1 ? addCommands[0] : new BatchCommand(addCommands, `Bring back ${newBeats.length} beats`)
    );
    setSelectedBeat(newBeats[0]);
    markChanged();
    // Links into them work again: the broken-links notice keeps only what is still broken.
    reportBrokenLinksAfterDelete([...state.beats, ...newBeats]);
    await forgetDeletedBeats(back.map(r => r.key!).filter(k => k !== undefined));
    notify.success(`Brought back ${newBeats.length} beat${newBeats.length === 1 ? '' : 's'}.`);
  }, [actions, state.beats, markChanged, reportBrokenLinksAfterDelete]);

  // VCS context menu handlers
  const vcsCtx = useVCSStatus();
  const handleViewBeatDiff = useCallback((beatId: string) => {
    // Find the file path for this beat from VCS changed files
    if (!vcsCtx) return;
    const allFiles = [
      ...vcsCtx.stagedFiles.map(f => f.path),
      ...vcsCtx.unstagedFiles.map(f => f.path),
      ...vcsCtx.changedFiles,
    ];
    const safeBeatId = beatId.replace(/[^a-zA-Z0-9_-]/g, '_');
    const file = allFiles.find(f => f.includes(`_${beatId}.json`) || f.includes(`_${safeBeatId}.json`));
    if (file) {
      setDiffViewerFile(file);
    }
  }, [vcsCtx]);

  const handleViewBeatHistory = useCallback((beatId: string) => {
    // Open VCS panel to History tab, filtered to this beat's file
    // For now just open the panel - the HistoryTab will show all history
    setVcsPanelOpen(true);
  }, []);

  const handleRevertBeat = useCallback(async (beatId: string) => {
    if (!vcsCtx) return;
    const allFiles = [
      ...vcsCtx.stagedFiles.map(f => f.path),
      ...vcsCtx.unstagedFiles.map(f => f.path),
      ...vcsCtx.changedFiles,
    ];
    const safeBeatId = beatId.replace(/[^a-zA-Z0-9_-]/g, '_');
    const file = allFiles.find(f => f.includes(`_${beatId}.json`) || f.includes(`_${safeBeatId}.json`));
    if (file) {
      const confirmed = await confirmAction({
        title: 'Discard this beat\u2019s uncommitted changes?',
        message: `${file} goes back to its last committed state. This cannot be undone.`,
        confirmLabel: 'Discard changes',
        destructive: true,
      });
      if (confirmed) {
        await vcsCtx.revertFiles([file]);
      }
    }
  }, [vcsCtx]);

  // Auto-layout handler - rearranges all beats using the tree layout algorithm
  const handleAutoLayout = useCallback(() => {
    if (state.beats.length === 0) return;

    // Convert beats to the format needed by the layout algorithm
    const beatsForLayout = state.beats.map(beat => ({
      id: beat.id,
      type: beat.type,
      cluster: beat.cluster,
      position: { x: beat.x || 0, y: beat.y || 0 },
      parameters: typeof beat.getParameters === 'function' ? beat.getParameters() : {},
    }));

    // Extract connections from beat objects (for simple beats with external connections)
    const externalEdges: Array<{ source: string; target: string }> = [];
    state.beats.forEach(beat => {
      if (typeof beat.getConnections === 'function') {
        const connections = beat.getConnections();
        connections.forEach((conn: any) => {
          if (conn.targetId) {
            externalEdges.push({ source: beat.id, target: conn.targetId });
          }
        });
      }
    });

    // Check if there are clusters with beats
    const clusters = state.clusters || [];
    const hasClusteredBeats = clusters.length > 0 && state.beats.some(b => b.cluster);

    // Collision detection helper - resolves overlaps after layout
    const resolveCollisions = (
      beatPositions: Map<string, { x: number; y: number }>,
      clusterPositions: Map<string, { x: number; y: number }>,
      clusterSizes: Map<string, { width: number; height: number }>
    ) => {
      const BEAT_WIDTH = 160;
      const BEAT_HEIGHT = 80; // Must match NODE_HEIGHT in ClusterContainerNode.tsx
      const PADDING = 25; // Slightly larger padding for cleaner separation
      const MAX_ITERATIONS = 100; // More iterations for complex layouts

      interface Element {
        id: string;
        x: number;
        y: number;
        width: number;
        height: number;
        isCluster: boolean;
      }

      const elements: Element[] = [];

      // Add unclustered beats
      beatPositions.forEach((pos, id) => {
        elements.push({ id, x: pos.x, y: pos.y, width: BEAT_WIDTH, height: BEAT_HEIGHT, isCluster: false });
      });

      // Add clusters
      clusterPositions.forEach((pos, id) => {
        const size = clusterSizes.get(id) || { width: 300, height: 200 };
        elements.push({ id, x: pos.x, y: pos.y, width: size.width, height: size.height, isCluster: true });
        console.log(`[Collision] Adding cluster ${id}: pos=(${pos.x.toFixed(0)}, ${pos.y.toFixed(0)}), size=${size.width}x${size.height}`);
      });

      // Check overlap between two elements
      const overlaps = (a: Element, b: Element): boolean => {
        return !(a.x + a.width + PADDING < b.x ||
                 b.x + b.width + PADDING < a.x ||
                 a.y + a.height + PADDING < b.y ||
                 b.y + b.height + PADDING < a.y);
      };

      // Iteratively resolve overlaps with increasing force
      for (let iter = 0; iter < MAX_ITERATIONS; iter++) {
        let hadOverlap = false;
        // Increase push force as iterations go on to break deadlocks
        const forceMult = 1 + (iter / MAX_ITERATIONS) * 0.5;

        for (let i = 0; i < elements.length; i++) {
          for (let j = i + 1; j < elements.length; j++) {
            const a = elements[i];
            const b = elements[j];

            if (overlaps(a, b)) {
              hadOverlap = true;

              // Determine collision type for different push strengths
              const isClusterCluster = a.isCluster && b.isCluster;
              const isClusterBeat = (a.isCluster && !b.isCluster) || (!a.isCluster && b.isCluster);

              // Log cluster-cluster overlaps
              if (isClusterCluster && iter === 0) {
                console.log(`[Collision] CLUSTER OVERLAP: ${a.id} (${a.x.toFixed(0)},${a.y.toFixed(0)} ${a.width}x${a.height}) vs ${b.id} (${b.x.toFixed(0)},${b.y.toFixed(0)} ${b.width}x${b.height})`);
              }

              // Calculate centers
              const aCenterX = a.x + a.width / 2;
              const aCenterY = a.y + a.height / 2;
              const bCenterX = b.x + b.width / 2;
              const bCenterY = b.y + b.height / 2;

              // Calculate overlap amounts
              const overlapX = (a.width + b.width) / 2 + PADDING - Math.abs(aCenterX - bCenterX);
              const overlapY = (a.height + b.height) / 2 + PADDING - Math.abs(aCenterY - bCenterY);

              // Push apart in direction of least overlap
              // Use MUCH stronger push for cluster-cluster collisions
              if (overlapX < overlapY) {
                let shift: number;
                if (isClusterCluster) {
                  // Full overlap + extra margin for clusters
                  shift = overlapX + 50;
                } else if (isClusterBeat) {
                  // For cluster-beat: only move the beat, push it fully clear
                  shift = overlapX + 20;
                } else {
                  // Beat-beat: normal push
                  shift = (overlapX / 2 + 5) * forceMult;
                }

                if (isClusterBeat) {
                  // Only move the beat, not the cluster
                  if (a.isCluster) {
                    b.x += aCenterX <= bCenterX ? shift : -shift;
                  } else {
                    a.x += aCenterX <= bCenterX ? -shift : shift;
                  }
                } else {
                  if (aCenterX <= bCenterX) {
                    a.x -= shift / 2;
                    b.x += shift / 2;
                  } else {
                    a.x += shift / 2;
                    b.x -= shift / 2;
                  }
                }
              } else {
                let shift: number;
                if (isClusterCluster) {
                  // Full overlap + extra margin for clusters
                  shift = overlapY + 50;
                } else if (isClusterBeat) {
                  // For cluster-beat: only move the beat
                  shift = overlapY + 20;
                } else {
                  // Beat-beat: normal push
                  shift = (overlapY / 2 + 5) * forceMult;
                }

                if (isClusterBeat) {
                  // Only move the beat, not the cluster
                  if (a.isCluster) {
                    b.y += aCenterY <= bCenterY ? shift : -shift;
                  } else {
                    a.y += aCenterY <= bCenterY ? -shift : shift;
                  }
                } else {
                  if (aCenterY <= bCenterY) {
                    a.y -= shift / 2;
                    b.y += shift / 2;
                  } else {
                    a.y += shift / 2;
                    b.y -= shift / 2;
                  }
                }
              }
            }
          }
        }

        if (!hadOverlap) break;
      }

      // Extract resolved positions
      const resolvedBeats = new Map<string, { x: number; y: number }>();
      const resolvedClusters = new Map<string, { x: number; y: number }>();

      elements.forEach(el => {
        if (el.isCluster) {
          resolvedClusters.set(el.id, { x: el.x, y: el.y });
          console.log(`[Collision] Final cluster ${el.id}: (${el.x.toFixed(0)}, ${el.y.toFixed(0)})`);
        } else {
          resolvedBeats.set(el.id, { x: el.x, y: el.y });
        }
      });

      // Check if clusters still overlap after resolution
      const clusterEls = elements.filter(e => e.isCluster);
      for (let i = 0; i < clusterEls.length; i++) {
        for (let j = i + 1; j < clusterEls.length; j++) {
          if (overlaps(clusterEls[i], clusterEls[j])) {
            console.warn(`[Collision] WARNING: Clusters still overlap after resolution: ${clusterEls[i].id} and ${clusterEls[j].id}`);
          }
        }
      }

      return { resolvedBeats, resolvedClusters };
    };

    // Helper to resolve collisions between beats inside a cluster
    const resolveInternalBeatCollisions = (
      beatPositions: Map<string, { x: number; y: number }>
    ): Map<string, { x: number; y: number }> => {
      console.log('🔴🔴🔴 resolveInternalBeatCollisions CALLED with', beatPositions.size, 'beats');
      const BEAT_WIDTH = 160;
      const BEAT_HEIGHT = 80;
      const PADDING = 25; // Slightly larger padding for cleaner separation
      const MAX_ITERATIONS = 100; // More iterations for complex clusters

      // Convert to array for easier manipulation
      const beats = Array.from(beatPositions.entries()).map(([id, pos]) => ({
        id,
        x: pos.x,
        y: pos.y,
        width: BEAT_WIDTH,
        height: BEAT_HEIGHT,
      }));

      console.log('🟢🟢🟢 Created beats array with', beats.length, 'items');

      if (beats.length <= 1) {
        console.log('🟡🟡🟡 Only 1 or fewer beats, returning early');
        return beatPositions;
      }

      // Debug: Log all beat positions
      console.log('🔵🔵🔵 Checking beats for collisions:', beats.slice(0, 3));

      // Check overlap between two beats
      const overlaps = (a: typeof beats[0], b: typeof beats[0]): boolean => {
        const noOverlapRight = a.x + a.width + PADDING < b.x;
        const noOverlapLeft = b.x + b.width + PADDING < a.x;
        const noOverlapBottom = a.y + a.height + PADDING < b.y;
        const noOverlapTop = b.y + b.height + PADDING < a.y;
        const hasOverlap = !(noOverlapRight || noOverlapLeft || noOverlapBottom || noOverlapTop);
        return hasOverlap;
      };

      // Debug: Check first few pairs for overlap
      if (beats.length >= 2) {
        for (let i = 0; i < Math.min(3, beats.length); i++) {
          for (let j = i + 1; j < Math.min(4, beats.length); j++) {
            const a = beats[i];
            const b = beats[j];
            console.log(`[CollisionDetection] Pair ${a.id}-${b.id}: a=(${a.x},${a.y}), b=(${b.x},${b.y}), overlaps=${overlaps(a, b)}`);
          }
        }
      }

      // Iteratively resolve overlaps with increasing force
      let totalOverlapsFound = 0;
      for (let iter = 0; iter < MAX_ITERATIONS; iter++) {
        let hadOverlap = false;
        // Increase push force as iterations go on to break deadlocks
        const forceMult = 1 + (iter / MAX_ITERATIONS) * 0.5;

        for (let i = 0; i < beats.length; i++) {
          for (let j = i + 1; j < beats.length; j++) {
            const a = beats[i];
            const b = beats[j];

            if (overlaps(a, b)) {
              hadOverlap = true;
              totalOverlapsFound++;

              // Calculate centers
              const aCenterX = a.x + a.width / 2;
              const aCenterY = a.y + a.height / 2;
              const bCenterX = b.x + b.width / 2;
              const bCenterY = b.y + b.height / 2;

              // Calculate overlap amounts
              const overlapX = (a.width + b.width) / 2 + PADDING - Math.abs(aCenterX - bCenterX);
              const overlapY = (a.height + b.height) / 2 + PADDING - Math.abs(aCenterY - bCenterY);

              // Push apart in direction of least overlap
              // Use full overlap amount (not half) to guarantee separation
              if (overlapX < overlapY) {
                const shift = (overlapX / 2 + 5) * forceMult;
                if (aCenterX <= bCenterX) {
                  a.x -= shift;
                  b.x += shift;
                } else {
                  a.x += shift;
                  b.x -= shift;
                }
              } else {
                const shift = (overlapY / 2 + 5) * forceMult;
                if (aCenterY <= bCenterY) {
                  a.y -= shift;
                  b.y += shift;
                } else {
                  a.y += shift;
                  b.y -= shift;
                }
              }
            }
          }
        }

        if (!hadOverlap) {
          console.log(`[CollisionDetection] Resolved all overlaps in ${iter} iterations, total overlaps found: ${totalOverlapsFound}`);
          break;
        }
      }
      if (totalOverlapsFound > 0) {
        console.log(`[CollisionDetection] After ${MAX_ITERATIONS} iterations, total overlaps resolved: ${totalOverlapsFound}`);
      }

      // NOTE: We no longer clamp minimum x/y here because:
      // 1. It was destroying spacing by clamping multiple negative values to the same position
      // 2. The caller now normalizes positions after collision resolution

      // Return resolved positions
      const resolved = new Map<string, { x: number; y: number }>();
      beats.forEach(beat => {
        resolved.set(beat.id, { x: beat.x, y: beat.y });
      });

      return resolved;
    };

    // Normalize all positions to ensure minimum padding from origin
    // This prevents beats from being placed at negative coordinates or too close to edges
    const normalizePositions = (
      beatPositions: Map<string, { x: number; y: number }>,
      clusterPositions: Map<string, { x: number; y: number }>,
      _clusterSizes: Map<string, { width: number; height: number }>
    ) => {
      const MIN_X = 100; // Minimum X padding from left edge
      const MIN_Y = 50;  // Minimum Y padding from top edge

      // Find the minimum X and Y across all elements
      let minX = Infinity;
      let minY = Infinity;

      beatPositions.forEach((pos) => {
        minX = Math.min(minX, pos.x);
        minY = Math.min(minY, pos.y);
      });

      clusterPositions.forEach((pos) => {
        minX = Math.min(minX, pos.x);
        minY = Math.min(minY, pos.y);
      });

      // Calculate shift needed to ensure minimum padding
      const shiftX = minX < MIN_X ? MIN_X - minX : 0;
      const shiftY = minY < MIN_Y ? MIN_Y - minY : 0;

      // If no shift needed, return original positions
      if (shiftX === 0 && shiftY === 0) {
        return { normalizedBeats: beatPositions, normalizedClusters: clusterPositions };
      }

      // Apply shift to all positions
      const normalizedBeats = new Map<string, { x: number; y: number }>();
      const normalizedClusters = new Map<string, { x: number; y: number }>();

      beatPositions.forEach((pos, id) => {
        normalizedBeats.set(id, { x: pos.x + shiftX, y: pos.y + shiftY });
      });

      clusterPositions.forEach((pos, id) => {
        normalizedClusters.set(id, { x: pos.x + shiftX, y: pos.y + shiftY });
      });

      console.log(`[Auto-layout] Normalized positions: shifted by (${shiftX}, ${shiftY})`);
      return { normalizedBeats, normalizedClusters };
    };

    if (hasClusteredBeats) {
      // Use cluster-aware layout
      const clusterInfos = clusters.map(cluster => ({
        id: cluster.id,
        beatIds: state.beats.filter(b => b.cluster === cluster.id).map(b => b.id),
        containerBounds: cluster.containerBounds,
        containerPosition: cluster.containerPosition,
      }));

      const result: ClusterAwareLayoutResult = applyClusterAwareTreeLayout(
        beatsForLayout,
        clusterInfos,
        undefined,
        externalEdges
      );
      console.log(`[AutoArrange] Layout result - cluster positions:`, Array.from(result.clusterPositions.entries()));

      // First resolve internal collisions for each cluster, then calculate sizes
      // This ensures clusters are sized based on collision-resolved positions
      const BEAT_WIDTH = 160;
      const BEAT_HEIGHT = 80; // Must match NODE_HEIGHT in ClusterContainerNode.tsx
      const CLUSTER_PADDING = 60; // Padding around beats inside cluster (increased for bottom space)

      // Resolve collisions for all clusters first, then normalize to positive coordinates
      const resolvedClusterInternalPositions = new Map<string, Map<string, { x: number; y: number }>>();
      result.clusterInternalPositions.forEach((internalPositions, clusterId) => {
        console.log(`[AutoArrange] Cluster ${clusterId}: ${internalPositions.size} beats before collision resolution`);
        const resolved = resolveInternalBeatCollisions(internalPositions);

        // Normalize positions to ensure all are positive and start from cluster padding
        // Find minimum x and y values
        let minX = Infinity, minY = Infinity;
        resolved.forEach(pos => {
          minX = Math.min(minX, pos.x);
          minY = Math.min(minY, pos.y);
        });

        // Shift all positions so minimum is at (40, 40) — cluster internal
        // padding in CONTENT-relative coordinates (the stored convention:
        // y = 0 is just below the header bar). The old value of 60 baked a
        // header allowance into the stored y, double-counting the header
        // once the graph renders children parent-relative (+header itself).
        const INTERNAL_PADDING_X = 40;
        const INTERNAL_PADDING_Y = 40;
        const shiftX = INTERNAL_PADDING_X - minX;
        const shiftY = INTERNAL_PADDING_Y - minY;

        const normalized = new Map<string, { x: number; y: number }>();
        resolved.forEach((pos, beatId) => {
          normalized.set(beatId, { x: pos.x + shiftX, y: pos.y + shiftY });
        });

        console.log(`[AutoArrange] Cluster ${clusterId}: normalized positions (shifted by ${shiftX}, ${shiftY})`, Array.from(normalized.entries()));
        resolvedClusterInternalPositions.set(clusterId, normalized);
      });

      // Calculate cluster sizes from RESOLVED positions (after collision detection)
      const clusterSizes = new Map<string, { width: number; height: number }>();
      clusters.forEach(c => {
        const internalPositions = resolvedClusterInternalPositions.get(c.id);
        if (internalPositions && internalPositions.size > 0) {
          // Calculate the maximum extent of internal beats from cluster origin
          // Internal positions are relative to cluster origin (0,0), with layout starting
          // at startX=40, startY=60 to account for padding and header
          let maxX = 0, maxY = 0;
          internalPositions.forEach((pos) => {
            maxX = Math.max(maxX, pos.x + BEAT_WIDTH);
            maxY = Math.max(maxY, pos.y + BEAT_HEIGHT);
          });
          // Add padding after the rightmost/bottommost beat
          // Use smaller minimums to avoid overly wide clusters for simple vertical stacks
          const width = Math.max(240, maxX + CLUSTER_PADDING);  // Reduced from 300
          const height = Math.max(160, maxY + CLUSTER_PADDING); // Reduced from 200
          clusterSizes.set(c.id, { width, height });
          console.log(`[AutoArrange] Cluster ${c.id} size: ${width}x${height} (maxX=${maxX}, maxY=${maxY})`);
        } else {
          // Fallback to stored bounds or default
          clusterSizes.set(c.id, c.containerBounds || { width: 300, height: 200 });
        }
      });

      // Resolve any overlaps between beats and clusters
      console.log(`[AutoArrange] Resolving collisions: ${result.beatPositions.size} beats, ${result.clusterPositions.size} clusters`);
      const { resolvedBeats, resolvedClusters } = resolveCollisions(
        result.beatPositions,
        result.clusterPositions,
        clusterSizes
      );
      console.log(`[AutoArrange] After collision resolution:`, Array.from(resolvedClusters.entries()));

      // Normalize positions to ensure all elements are visible (not at negative coords)
      const { normalizedBeats, normalizedClusters } = normalizePositions(
        resolvedBeats,
        resolvedClusters,
        clusterSizes
      );

      // Apply normalized positions to unclustered beats
      normalizedBeats.forEach((pos, beatId) => {
        actions.moveBeat(beatId, pos);
      });

      // Apply normalized positions to clusters and update their sizes
      normalizedClusters.forEach((pos, clusterId) => {
        if (actions.moveCluster) {
          actions.moveCluster(clusterId, pos);
        }
        // Also update cluster size to fit all internal beats
        const newSize = clusterSizes.get(clusterId);
        if (newSize && actions.resizeCluster) {
          actions.resizeCluster(clusterId, newSize.width, newSize.height);
        }
      });

      // Apply positions to beats inside clusters (already collision-resolved)
      resolvedClusterInternalPositions.forEach((resolvedPositions, clusterId) => {
        resolvedPositions.forEach((pos, beatId) => {
          if (actions.moveBeatInContainer) {
            actions.moveBeatInContainer(beatId, clusterId, pos.x, pos.y);
          }
        });
      });
    } else {
      // No clusters - use standard layout
      // Use first beat as start beat to ensure it's positioned at top
      const startBeatId = state.beats[0]?.id;
      const newPositions = applyTreeLayoutToBeats(beatsForLayout, undefined, externalEdges, startBeatId);

      // Resolve overlapping beats using collision detection
      const { resolvedBeats } = resolveCollisions(
        newPositions,
        new Map(), // No clusters
        new Map()  // No cluster sizes
      );

      // Normalize positions for non-clustered layout
      const { normalizedBeats } = normalizePositions(
        resolvedBeats,
        new Map(), // No clusters
        new Map()  // No cluster sizes
      );

      // Apply normalized positions to all beats
      normalizedBeats.forEach((pos, beatId) => {
        actions.moveBeat(beatId, pos);
      });
    }

    markChanged();
  }, [state.beats, state.clusters, actions, markChanged]);

  // Deferred cluster-aware auto-arrange. AI story injection registers
  // clusters AFTER the batched beat load, so it can't run the arrange
  // synchronously — it sets this flag instead and the effect fires once
  // the injected beats + clusters are actually in state (signal-based,
  // no timers). This is what keeps AI-generated clusters sized to their
  // members and clear of unclustered beats.
  const pendingClusterArrangeRef = useRef(false);
  useEffect(() => {
    if (!pendingClusterArrangeRef.current) return;
    const hasClusteredBeats =
      (state.clusters || []).length > 0 && state.beats.some(b => b.cluster);
    if (!hasClusteredBeats) return;
    pendingClusterArrangeRef.current = false;
    handleAutoLayout();
  }, [state.beats, state.clusters, handleAutoLayout]);

  // Electron integration - View > Auto-arrange Beats menu item
  useEffect(() => {
    if (!isElectron() || !window.electronAPI?.onMenuAutoArrange) {
      return;
    }
    const unsubscribe = window.electronAPI.onMenuAutoArrange(() => {
      console.log('[Electron] Auto-arrange requested from menu');
      handleAutoLayout();
    });
    return unsubscribe;
  }, [handleAutoLayout]);

  // Electron integration - Version Control menu items
  useEffect(() => {
    if (!isElectron()) return;
    const api = window.electronAPI;
    const unsubs: (() => void)[] = [];

    if (api?.onVCSTogglePanel) {
      unsubs.push(api.onVCSTogglePanel(() => setVcsPanelOpen(prev => !prev)));
    }
    if (api?.onVCSTrackVersions) {
      unsubs.push(api.onVCSTrackVersions(() => {
        // No repo yet (and a folder to init in) → the plain-language dialog;
        // already tracking → the panel. Mirrors the status-bar affordance.
        if (vcsCtx && vcsCtx.projectPath && (vcsCtx.type === 'none' || vcsCtx.gitNotInstalled)) {
          setShowGitInitDialog(true);
        } else {
          setVcsPanelOpen(true);
        }
      }));
    }
    if (api?.onVCSCommit) {
      unsubs.push(api.onVCSCommit(() => {
        setVcsPanelOpen(true);
        // Focus lands after the panel mounts; the tab listens for this event.
        setTimeout(() => window.dispatchEvent(new Event('asaps:focusCommitInput')), 150);
      }));
    }
    if (api?.onVCSPush && vcsCtx) {
      unsubs.push(api.onVCSPush(() => { vcsCtx.push(); }));
    }
    if (api?.onVCSPull && vcsCtx) {
      unsubs.push(api.onVCSPull(() => { vcsCtx.pull(); }));
    }
    if (api?.onVCSStash && vcsCtx) {
      unsubs.push(api.onVCSStash(() => { vcsCtx.stash(); }));
    }
    if (api?.onVCSStashPop && vcsCtx) {
      unsubs.push(api.onVCSStashPop(() => { vcsCtx.stashPop(); }));
    }
    if (api?.onVCSRefresh && vcsCtx) {
      unsubs.push(api.onVCSRefresh(() => { vcsCtx.refresh(); }));
    }
    if (api?.onMenuCloneRepo) {
      unsubs.push(api.onMenuCloneRepo(() => setShowCloneRepoDialog(true)));
    }
    if (api?.onMenuNewGitHubProject) {
      unsubs.push(api.onMenuNewGitHubProject(() => setShowNewGitHubProjectDialog(true)));
    }

    return () => unsubs.forEach(u => u());
  }, [vcsCtx]);

  // Reload translations from disk after successful VCS operations (pull, stash pop, etc.)
  // This handles both cases:
  //   - Translations already loaded: sync staleness against updated source
  //   - No translations loaded yet: load newly pulled translation files from disk

  /** Translated renderer-chrome strings staged in a language resource
   *  (project.globalSettings.uiStrings.*) — lets the Preview Window show a
   *  translated "Inventory" title etc. WITHOUT an AI provider. */
  const stagedUiStringsFrom = (resource: any): Record<string, string> | null => {
    const prefix = 'project.globalSettings.uiStrings.';
    const out: Record<string, string> = {};
    for (const [k, entry] of Object.entries((resource?.strings ?? {}) as Record<string, any>)) {
      if (!k.startsWith(prefix)) continue;
      const v = typeof entry === 'string' ? entry : entry?.value;
      if (typeof v === 'string' && v) out[k.slice(prefix.length)] = v;
    }
    return Object.keys(out).length ? out : null;
  };

  useEffect(() => {
    if (!vcsCtx) return;
    let syncTimer: ReturnType<typeof setTimeout> | null = null;
    const unsub = vcsCtx.onEvent((event) => {
      if (event.type !== 'success') return;
      // Only operations that changed files on disk invalidate editor state.
      // commit/stage/push leave the working tree untouched — clearing undo
      // or re-reading translations for them destroys work for no reason.
      if (!event.treeRewritten) return;

      // After git reset, skip the entire post-VCS handler — the load effect
      // handles translation loading correctly, and re-reading from disk here
      // would reintroduce stale markers from committed translation files.
      if (skipPostVCSSyncRef.current) {
        skipPostVCSSyncRef.current = false;
        return;
      }

      // Clear undo history because the project state on disk has changed
      // externally (pull, stash pop, revert, reset, clean, p4 sync).
      getCommandManager().clear();

      if (syncTimer) clearTimeout(syncTimer);
      syncTimer = setTimeout(async () => {
        const proj = currentProjectRef2.current;
        if (!proj?.id) return;
        // Use projectPathRef as fallback — proj.directoryPath may not always be set
        const dirPath = proj.directoryPath || projectPathRef.current;
        if (!dirPath) {
          console.log('[App] Post-VCS: No directory path, skipping translation reload');
          return;
        }

        const api = window.electronAPI;
        if (!api?.fs) return;

        try {
          // Read translation files from the translations/ directory on disk
          const sep = dirPath.includes('\\') ? '\\' : '/';
          const translationsDir = dirPath + sep + 'translations';
          const dirExists = await api.fs.exists(translationsDir);
          if (!dirExists) {
            // No translations directory — if we had translations, clear them
            if (translationStateRef.current.translations.length > 0) {
              translationActionsRef.current.clearTranslations();
            }
            return;
          }

          const entries = await api.fs.readDir(translationsDir);
          const resources: any[] = [];
          let manifest: any = undefined;

          for (const entry of entries) {
            const name = entry.name || entry;
            if (typeof name !== 'string') continue;
            const filePath = translationsDir + sep + name;

            if (name === '_manifest.json') {
              try {
                const buf = await api.fs.readFile(filePath);
                const text = buf instanceof Uint8Array || buf instanceof ArrayBuffer
                  ? new TextDecoder().decode(buf) : String(buf);
                manifest = JSON.parse(text);
              } catch { /* skip */ }
            } else if (name.endsWith('.strings.json')) {
              try {
                const buf = await api.fs.readFile(filePath);
                const text = buf instanceof Uint8Array || buf instanceof ArrayBuffer
                  ? new TextDecoder().decode(buf) : String(buf);
                resources.push(JSON.parse(text));
              } catch { /* skip */ }
            }
          }

          if (resources.length > 0) {
            console.log('[App] Post-VCS: Loaded', resources.length, 'translation(s) from disk:',
              resources.map((r: any) => r.languageCode));
            translationActionsRef.current.loadTranslations(resources, manifest);
            // Also update the project object so next save includes them
            proj.translations = resources;
            proj.translationManifest = manifest;
          } else if (translationStateRef.current.translations.length > 0) {
            // Translation files were removed (e.g., reverted)
            translationActionsRef.current.clearTranslations();
            delete proj.translations;
            delete proj.translationManifest;
          }

          // Sync to detect new/stale/orphaned strings (e.g., pulled new beats)
          if (translationStateRef.current.translations.length > 0) {
            try {
              const projectData = await getProjectDataForExport(proj.id);
              translationActionsRef.current.syncAllTranslations(projectData);
            } catch (e) {
              console.error('[App] Post-VCS translation sync failed:', e);
            }
          }
        } catch (e) {
          console.error('[App] Post-VCS translation reload failed:', e);
        }
      }, 500);
    });
    return () => {
      unsub();
      if (syncTimer) clearTimeout(syncTimer);
    };
  }, [vcsCtx]);

  const handleExport = useCallback(async () => {
    try {
      const asml = actions.exportStory(assets, characters);
      const blob = new Blob([asml], { type: 'text/xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${state.title.replace(/\s+/g, '_')}.xml`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
      notify.error('Could not export the story.', { detail: errorMessage(error) });
    }
  }, [actions, state.title, assets, characters]);

  const handleImport = useCallback(async () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.xml';

    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      try {
        const text = await file.text();

        // Check if the ASML file references assets
        const manifest = ASMLParser.getAssetManifest(text);

        if (manifest.hasAssets()) {
          // Show import dialog for asset selection
          setImportAsmlContent(text);
          setImportAsmlManifest(manifest);
          setShowImportAsmlDialog(true);
        } else {
          // No assets, import directly. Save the open project, keep auto-save
          // from writing the imported story into it, and start from nothing
          // of its own (settings, translations, AI records included).
          if (!(await flushPendingSave())) console.warn('[App] Could not save the current project before the ASML import');
          pauseAutoSave();
          forgetOpenProject();
          pendingNewProjectIdRef.current = 'pending';

          let importResult;
          try {
            importResult = await actions.importStory(text);
          } catch (err) {
            pendingNewProjectIdRef.current = null;
            resumeAutoSave();
            throw err;
          }

          // CRITICAL: Create a new project for the imported story
          // Use the title from the import result (not state, which is async)
          const importedTitle = importResult.title || 'Imported Story';
          const newProjectId = await createProject(importedTitle, `Imported from ASML`);
          pendingNewProjectIdRef.current = newProjectId;
          loadedProjectIdRef.current = newProjectId;
          syncProjectData();
          resumeAutoSave();
          markChanged();
          console.log('[App] ASML import - Created new project:', newProjectId, 'with title:', importedTitle);

          notify.success(`Imported "${importedTitle}".`);
        }
      } catch (error) {
        if (pendingNewProjectIdRef.current === 'pending') {
          pendingNewProjectIdRef.current = null;
          resumeAutoSave();
        }
        // Log full error details for debugging
        console.error('Import failed:', error);
        if (error instanceof Error) {
          console.error('Error message:', error.message);
          console.error('Error stack:', error.stack);
        } else {
          console.error('Non-Error thrown:', JSON.stringify(error, null, 2));
        }
        const errorMsg = error instanceof Error ? error.message : String(error);
        notify.error('Could not import the story.', { detail: errorMsg });
      }
    };

    input.click();
  }, [actions, createProject, flushPendingSave, pauseAutoSave, resumeAutoSave, forgetOpenProject, syncProjectData, markChanged]);

  /**
   * Handle import dialog completion (with or without assets)
   */
  const handleImportAsmlComplete = useCallback(async (result: {
    fileMap: Map<string, File>;
    filesFound: number;
    filesMissing: number;
  }) => {
    setShowImportAsmlDialog(false);

    // Save the open project, keep auto-save from writing the imported story
    // into it, and start from nothing of its own: the imported settings are
    // merged onto defaults below, not onto the open project's.
    if (!(await flushPendingSave())) console.warn('[App] Could not save the current project before the ASML import');
    pauseAutoSave();
    forgetOpenProject();
    pendingNewProjectIdRef.current = 'pending';

    try {
      // Create a temporary project ID for asset storage during import
      // We'll create the real project after import succeeds
      const tempProjectId = `import-${Date.now()}`;

      // Import with or without assets
      const importResult = await actions.importStory(importAsmlContent, {
        fileMap: result.fileMap,
        addAsset: async (asset: Asset, blob: Blob) => {
          try {
            // Convert to stored format and persist using HybridStorageAdapter
            const storedAsset = await assetToStored(asset, tempProjectId, blob);
            const storage = getStorageAdapter();
            await storage.initialize();
            await storage.saveAsset(storedAsset);
            console.log('[handleImportAsmlComplete] Persisted asset:', asset.name);

            // Add to local state
            setAssets(prev => [...prev, asset]);
            return true;
          } catch (err) {
            console.error('[handleImportAsmlComplete] Failed to persist asset:', asset.name, err);
            // Still add to local state as fallback
            setAssets(prev => [...prev, asset]);
            return true;
          }
        },
        projectId: tempProjectId
      });

      setSelectedBeat(null);

      // Add imported characters to character state
      if (importResult.characters && importResult.characters.length > 0) {
        setCharacters(prev => [...prev, ...importResult.characters]);
        console.log('[handleImportAsmlComplete] Added characters:', importResult.characters.map(c => c.displayName));
      }

      // Merge imported settings into globalSettings
      // This is needed because ASML settings (like backgroundMusic) are stored in state.settings
      // but the UI uses globalSettings
      // NOTE: We use importResult.settings (returned directly) instead of state.settings
      // because React's setState is async and state.settings won't be updated yet
      const importedSettings = importResult.settings;
      if (importedSettings && Object.keys(importedSettings).length > 0) {
        console.log('[handleImportAsmlComplete] Merging imported settings:', importedSettings);
        setGlobalSettings(prev => {
          // Helper to filter out null/undefined values from an object
          // This prevents null values from overwriting defaults during spread
          const filterNullValues = (obj: Record<string, any> | undefined): Record<string, any> => {
            if (!obj) return {};
            return Object.fromEntries(
              Object.entries(obj).filter(([_, v]) => v !== null && v !== undefined)
            );
          };

          // Helper to calculate contrasting text color based on background
          // Uses relative luminance formula to determine if background is light or dark
          const getContrastingTextColor = (bgColor: string): string => {
            // Parse hex color (supports #RGB, #RRGGBB)
            let hex = bgColor.replace('#', '');
            if (hex.length === 3) {
              hex = hex.split('').map(c => c + c).join('');
            }
            const r = parseInt(hex.substring(0, 2), 16) / 255;
            const g = parseInt(hex.substring(2, 4), 16) / 255;
            const b = parseInt(hex.substring(4, 6), 16) / 255;

            // Calculate relative luminance (WCAG formula)
            const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;

            // Return dark text for light backgrounds, light text for dark backgrounds
            return luminance > 0.5 ? '#1a1a1a' : '#ffffff';
          };

          // Map ASML textbox colors to GlobalSettings colors
          // ASML stores textbox bgcolor/bordercolor in textbox section, but GlobalSettings uses colors section
          const textboxBgColor = importedSettings.textbox?.bgcolor;
          const textboxBorderColor = importedSettings.textbox?.bordercolor;

          // Map ASML button colors to GlobalSettings if present
          const buttonBgColor = importedSettings.button?.bgcolor;
          const buttonTextColor = importedSettings.button?.textcolor;

          // Filter imported colors to exclude null values
          const filteredColors = filterNullValues(importedSettings.colors);

          // In ASML format:
          // - pcolor/palpha = button/choice BACKGROUND color/alpha (player-interactive)
          // - nonpcolor/nonpalpha = NPC textbox BACKGROUND color/alpha
          // Text colors are auto-calculated from backgrounds for readability

          return {
            ...prev,
            // Deep merge all settings categories to preserve defaults
            sound: {
              ...prev.sound,
              ...filterNullValues(importedSettings.sound)
            },
            colors: {
              ...prev.colors,
              // Button/choice background from pcolor
              ...(filteredColors.pcolor ? { pcolor: filteredColors.pcolor } : {}),
              ...(filteredColors.palpha !== undefined ? { palpha: filteredColors.palpha } : {}),
              // NPC textbox background from nonpcolor
              ...(filteredColors.nonpcolor ? { nonpcolor: filteredColors.nonpcolor } : {}),
              ...(filteredColors.nonpalpha !== undefined ? { nonpalpha: filteredColors.nonpalpha } : {}),
              // Text colors are auto-calculated (leave empty for auto)
              ptextcolor: '',
              nonptextcolor: '',
              // Override with explicit textbox border if present
              ...(textboxBorderColor ? { textBoxBorder: textboxBorderColor } : {}),
            },
            fonts: {
              ...prev.fonts,
              ...filterNullValues(importedSettings.fonts),
              // Map buttonFont to btnFont
              ...(importedSettings.fonts?.buttonFont ? { btnFont: importedSettings.fonts.buttonFont } : {}),
            },
            textbox: {
              ...prev.textbox,
              // Only merge supported textbox properties (already filtering for non-null)
              ...(importedSettings.textbox?.radius !== undefined ? { radius: importedSettings.textbox.radius } : {}),
              // Use nonpalpha (textbox background alpha) as opacity, fallback to textbox.opacity
              ...(filteredColors.nonpalpha !== undefined
                ? { opacity: filteredColors.nonpalpha }
                : importedSettings.textbox?.opacity !== undefined
                  ? { opacity: importedSettings.textbox.opacity }
                  : {}),
              ...(importedSettings.textbox?.padding !== undefined ? { padding: importedSettings.textbox.padding } : {}),
              ...(importedSettings.textbox?.borderWidth !== undefined ? { borderWidth: importedSettings.textbox.borderWidth } : {}),
            },
            debug: {
              ...prev.debug,
              ...filterNullValues(importedSettings.debug)
            },
            copyright: {
              ...prev.copyright,
              ...filterNullValues(importedSettings.copyright)
            }
          };
        });
      }

      // CRITICAL: Create a new project for the imported story
      // Use the title from the import result (not state, which is async)
      const importedTitle = importResult.title || 'Imported Story';
      const newProjectId = await createProject(importedTitle, `Imported from ASML`);
      pendingNewProjectIdRef.current = newProjectId;
      loadedProjectIdRef.current = newProjectId;
      syncProjectData();
      resumeAutoSave();
      markChanged();
      console.log('[App] ASML import with assets - Created new project:', newProjectId, 'with title:', importedTitle);

      // CRITICAL: Reassociate assets from tempProjectId to the actual project ID
      // Assets were saved with tempProjectId during import, but now need to be linked to the real project
      const storage = getStorageAdapter();
      const migratedCount = await storage.reassociateAssets(tempProjectId, newProjectId);
      console.log(`[App] ASML import - Reassociated ${migratedCount} assets from ${tempProjectId} to ${newProjectId}`);

      // Show summary
      const details: string[] = [];
      let problems = false;
      if (importResult.assetStats) {
        const stats = importResult.assetStats;
        details.push(
          `Backgrounds ${stats.backgroundsImported} · Props ${stats.propsImported} · Sounds ${stats.soundsImported} · `
          + `Characters ${stats.charactersCreated} (${stats.characterImagesImported} images)`,
        );
        if (stats.totalFilesMissing > 0) {
          details.push(`${stats.totalFilesMissing} file${stats.totalFilesMissing === 1 ? ' was' : 's were'} not found.`);
          problems = true;
        }
      }
      if (importResult.errors.length > 0) {
        details.push(`${importResult.errors.length} import warning${importResult.errors.length === 1 ? '' : 's'} (details in the console).`);
        console.warn('Import warnings:', importResult.errors);
        problems = true;
      }
      (problems ? notify.warning : notify.success)(
        problems ? 'Story imported, with some problems.' : 'Story imported.',
        { detail: details.join('\n') || undefined, sticky: problems },
      );
    } catch (error) {
      console.error('Import failed:', error);
      if (pendingNewProjectIdRef.current === 'pending') {
        pendingNewProjectIdRef.current = null;
        resumeAutoSave();
      }
      const errorMsg = error instanceof Error ? error.message : String(error);
      notify.error('Could not import the story.', { detail: errorMsg });
    }

    // Clear import state
    setImportAsmlContent('');
    setImportAsmlManifest(null);
  }, [actions, importAsmlContent, createProject, flushPendingSave, pauseAutoSave, resumeAutoSave, forgetOpenProject, syncProjectData, markChanged]);

  /**
   * Handle import dialog cancellation
   */
  const handleImportAsmlCancel = useCallback(() => {
    setShowImportAsmlDialog(false);
    setImportAsmlContent('');
    setImportAsmlManifest(null);
  }, []);

  /**
   * Open Twine import dialog
   */

  // ── Story merge (.asaps → open project) ─────────────────────────────
  const handleMergeStory = useCallback(async (
    analysis: MergeSourceAnalysis,
    decisions: CharacterDecision[],
    mode: 'separate' | 'versions' = 'separate',
  ): Promise<string> => {
    // Runaway copy-of-copy ids in the incoming story get short ones on the
    // way in (links among the incoming beats follow).
    const shortened = shortenRunawayBeatIds({ story: { beats: analysis.incomingBeats } }).project.story.beats;
    if (shortened !== analysis.incomingBeats) analysis = { ...analysis, incomingBeats: shortened };
    const result = computeMerge({
      source: analysis,
      mode,
      // Versions compare content: both sides through the same load-and-save
      // steps, so defaults and field order can't make equal beats differ.
      existingBeats: mode === 'versions'
        ? state.beats.map(serializeBeatForStory)
        : state.beats.map(b => ({ id: b.id, x: (b as any).x ?? 0, y: (b as any).y ?? 0 })),
      comparableIncoming: mode === 'versions'
        ? new Map(deserializeBeats(analysis.incomingBeats).map((b: Beat) => [b.id, serializeBeatForStory(b)]))
        : undefined,
      existingCharacters: characters,
      existingClusters: state.clusters || [],
      existingVariables: (globalSettings as any)?.variables || [],
      existingAssetIds: assets.map(a => a.id),
      decisions,
      targetProjectId: currentProject?.id || 'unsaved',
    });

    // Persist incoming assets + surface them in the asset panel
    const storage = getStorageManager();
    const uiAssets: Asset[] = [];
    for (const stored of result.assets) {
      if (currentProject) {
        try {
          await storage.createAsset(stored);
        } catch (e) {
          console.warn('[handleMergeStory] Failed to persist asset', stored.id, e);
        }
      }
      const url = URL.createObjectURL(stored.blob);
      uiAssets.push({
        id: stored.id,
        name: stored.filename,
        type: stored.mimeType.startsWith('image/') ? 'image' :
              stored.mimeType.startsWith('audio/') ? 'audio' :
              stored.mimeType.startsWith('video/') ? 'video' :
              stored.mimeType.includes('font') ? 'font' : 'image',
        url,
        size: stored.size,
        uploadedAt: new Date(stored.uploadedAt),
      } as Asset);
    }
    if (uiAssets.length > 0) setAssets(prev => [...prev, ...uiAssets]);

    // Characters (renamed/new only — reused ones already exist)
    if (result.characters.length > 0) {
      setCharacters(prev => [...prev, ...result.characters]);
    }

    // Variables union into global settings
    if (result.variables.length > 0) {
      setGlobalSettings(prev => ({
        ...prev,
        variables: [...(((prev as any)?.variables) || []), ...result.variables],
      } as GlobalSettings));
    }

    // Beats + wrapping cluster (single state update, edges extracted)
    const newBeats = deserializeBeats(result.beats);
    actions.mergeBeats(newBeats, result.cluster);

    markChanged();

    const { summary } = result;
    if (mode === 'versions') {
      const conflicts = summary.conflicts || [];
      const n = (k: number, one: string, many: string) => `${k} ${k === 1 ? one : many}`;
      return `Combined the other version of "${analysis.storyTitle}": ${n(summary.identical ?? 0, 'beat was', 'beats were')} the same in both, ` +
        `${n(summary.beats - conflicts.length, 'new beat', 'new beats')} came in` +
        (conflicts.length
          ? `, and ${n(conflicts.length, 'beat differs', 'beats differ')} between the two — the other version's copies are marked "(other version)": ` +
            conflicts.map(c => `"${c.name}"`).join(', ') + '. Compare each with your own, keep one, and reconnect the links'
          : '') +
        `. They are in the cluster "${summary.clusterName}". Save to keep.`;
    }
    return `Merged "${analysis.storyTitle}": ${summary.beats} beats, ` +
      `${summary.charactersAdded} new character(s)` +
      (summary.charactersReused ? ` (${summary.charactersReused} reused)` : '') +
      `, ${summary.assets} asset(s), ${summary.variablesAdded} variable(s) — ` +
      `all in cluster "${summary.clusterName}". Save to persist.`;
  }, [state.beats, state.clusters, characters, assets, globalSettings, currentProject, actions, markChanged]);

  const handleImportTwine = useCallback(() => {
    setShowImportTwineDialog(true);
  }, []);

  /**
   * Handle Twine import completion
   */
  const handleImportTwineComplete = useCallback(async (result: ImportResult) => {
    setShowImportTwineDialog(false);

    // The import becomes a new project of its own. It used to be saved as a
    // copy of the open project (its characters, settings, translations and
    // AI records came along, its assets moved over, and on the desktop the
    // copy kept the open project's folder). Save the open project as it is,
    // stop auto-save writing the Twine beats into it, then start clean.
    if (!(await flushPendingSave())) console.warn('[App] Could not save the current project before the Twine import');
    pauseAutoSave();
    forgetOpenProject();
    pendingNewProjectIdRef.current = 'pending';

    try {
      // Import beats from Twine result
      actions.importBeats(result.beats, {
        title: result.title,
        author: result.author,
        firstBeatId: result.firstBeatId,
      });

      setSelectedBeat(null);

      const projectName = result.title || 'Imported Twine Story';
      const newProjectId = await createProject(projectName, `Imported from Twine: ${result.title}`);

      // CRITICAL: Update refs to complete the transition
      // This prevents the load effect from treating this as a project switch
      pendingNewProjectIdRef.current = newProjectId;
      loadedProjectIdRef.current = newProjectId;
      console.log('[App] Twine import - Created new project:', newProjectId);

      // Now the beats go to the new project (createProject updated the ref).
      syncProjectData();
      resumeAutoSave();
      markChanged();
      void saveNow();

      // Show success message with stats
      const warningCount = result.warnings.length;
      if (warningCount > 0) console.log('[Twine Import] Warnings:', result.warnings);
      (warningCount > 0 ? notify.warning : notify.success)(
        `Imported "${result.title}" with ${result.beats.length} beats.`,
        warningCount > 0
          ? { detail: `${warningCount} import warning${warningCount === 1 ? '' : 's'} (details in the console).` }
          : undefined,
      );
    } catch (error) {
      console.error('Twine import failed:', error);
      // Clear pending flag on error
      pendingNewProjectIdRef.current = null;
      resumeAutoSave();
      const errorMsg = error instanceof Error ? error.message : String(error);
      notify.error('Could not import the Twine story.', { detail: errorMsg });
    }
  }, [actions, createProject, flushPendingSave, pauseAutoSave, resumeAutoSave, forgetOpenProject, syncProjectData, markChanged, saveNow]);

  /**
   * Handle Twine import cancellation
   */
  const handleImportTwineCancel = useCallback(() => {
    setShowImportTwineDialog(false);
  }, []);

  const handleExportZip = useCallback(async () => {
    if (!currentProject) {
      notify.warning('Open or create a project first.');
      return;
    }

    try {
      // First save the current state
      await saveNow();

      // Then export as ZIP
      await downloadProjectAsZip(currentProject.id, currentProject.name);

      notify.success(`Exported "${currentProject.name}" as a project file.`);
    } catch (error) {
      console.error('ZIP export failed:', error);
      notify.error('Could not export the project file.', { detail: errorMessage(error) });
    }
  }, [currentProject, saveNow]);

  // Template export (.asapst): same zip with the template flag — anyone
  // importing the file gets their own copy; the master is never edited.
  const handleExportTemplate = useCallback(async () => {
    if (!currentProject) {
      notify.warning('Open or create a project first.');
      return;
    }

    try {
      await saveNow();
      await downloadProjectAsZip(currentProject.id, currentProject.name, { asTemplate: true });
      notify.success('Template exported.', { detail: 'Anyone who opens this .asapst file gets their own copy of the project \u2014 the file itself is never edited.' });
    } catch (error) {
      console.error('Template export failed:', error);
      notify.error('Could not export the template.', { detail: errorMessage(error) });
    }
  }, [currentProject, saveNow]);

  const handleExportAsmlWithAssets = useCallback(async () => {
    try {
      // Generate ASML XML
      const asml = actions.exportStory(assets, characters);

      // Get stored assets for current project
      const storage = getStorageAdapter();
      await storage.initialize();
      const assetsResult = await storage.getProjectAssets(currentProject?.id || 'temp');
      const storedAssets = assetsResult.success ? assetsResult.data || [] : [];

      // Import the download function dynamically
      const { downloadAsmlWithAssets } = await import('./utils/projectZipManager');

      await downloadAsmlWithAssets(
        state.title || 'Untitled',
        asml,
        storedAssets
      );

      notify.success('Exported ASML 1.0 with assets.');
    } catch (error) {
      console.error('Export ASML with assets failed:', error);
      notify.error('Could not export ASML with assets.', { detail: errorMessage(error) });
    }
  }, [actions, assets, characters, state.title, currentProject]);

  // Core ZIP import — takes a pre-selected File. Shared by the toolbar
  // "Import ZIP" button (which opens the picker) AND the Project
  // Browser drag-drop zone, so the conflict-resolution + load-after-
  // import flow stays consistent across entry points.
  const handleImportZipFile = useCallback(async (file: File, importOptions?: { newName?: string }) => {
    const doImport = async (options: { overwrite?: boolean; generateNewId?: boolean; newName?: string } = {}) => {
      // Replacing a project (maybe the open one): no auto-save of what's on
      // screen may land between the import and the reload.
      if (options.overwrite) pauseAutoSave();
      try {
      const result = await importProjectFromZip(file, options);

      if (result.conflict) {
        const existingName = result.conflict.existingProjectName || 'Unknown';
        const incomingName = result.conflict.incomingProjectName || 'Unknown';

        const choice = await showImportConflictPrompt(
          `A project with this ID already exists!\n\nExisting: "${existingName}"\nImporting: "${incomingName}"\n\nEnter a new name or type "OVERWRITE" to replace:`,
          incomingName + ' (Copy)'
        );

        if (choice === null) {
          return;
        } else if (choice.toUpperCase() === 'OVERWRITE') {
          return doImport({ overwrite: true });
        } else if (choice.trim()) {
          return doImport({ generateNewId: true, newName: choice.trim() });
        } else {
          notify.warning('Enter a new name, or OVERWRITE to replace the existing project.');
          return;
        }
      }

      if (result.success && result.projectId) {
        // The open project replaced by the file: load it again (the load
        // effect skips a project it already shows).
        if (result.projectId === currentProjectRef2.current?.id) loadedProjectIdRef.current = null;
        await loadProject(result.projectId);
        notify.success('Project opened.');
      } else if (result.error) {
        throw new Error(result.error);
      }
      } finally {
        if (options.overwrite) resumeAutoSave();
      }
    };

    try {
      await doImport({ generateNewId: false, ...(importOptions ?? {}) });
    } catch (error) {
      console.error('ZIP import failed:', error);
      notify.error('Could not open the project file.', { detail: errorMessage(error) });
    }
  }, [loadProject, pauseAutoSave, resumeAutoSave]);
  handleImportZipFileRef.current = handleImportZipFile;

  const handleImportZip = useCallback(async () => {
    // Desktop: the system dialog, so the open knows the file's path (an
    // .asaps inside a Git repository gets the project-folder offer).
    const api = (window as any).electronAPI;
    if (api?.dialog?.open && openProjectPathRef.current) {
      const res = await api.dialog.open({
        properties: ['openFile'],
        filters: [{ name: 'ASAPS Projects', extensions: ['asaps', 'asapst', 'zip', 'json'] }],
      });
      if (!res?.canceled && res?.filePaths?.[0]) openProjectPathRef.current(res.filePaths[0]);
      return;
    }
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.zip,.asaps,.asaps.zip,.asapst,.json';

    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      await handleImportZipFile(file);
    };

    input.click();
  }, [handleImportZipFile]);

  // Serialize story data for preview window
  const storySpeakerAliasesRef = useRef<Record<string, string>>({});
  /** The story's speakers as the TTS menu lists them, for the Preview (voices of their own for unassigned speakers). */
  const storySpeakersRef = useRef<string[]>([]);
  const getSerializedStoryData = useCallback(() => {
    // Serialize beats with all their data
    const serializedBeats = state.beats.map(serializeBeatForStory);

    const storyData = {
      title: state.title,
      author: state.author,
      firstBeatId: getStoryForPreview().getFirstBeatId(),
      beats: serializedBeats,
      // Clusters carry their ambient sounds; without them Preview never
      // played one (user report, 2026-10-21).
      clusters: state.clusters,
    };

    // Apply translations if a language is active
    if (translationState.activeLanguage) {
      const resource = translationState.translations.find(
        t => t.languageCode === translationState.activeLanguage
      );
      if (resource) {
        // Wrap in project structure for applyTranslationResource, then unwrap
        const wrapped = { project: { story: storyData } };
        const translated = applyTranslationResource(wrapped, resource);
        // Speaker names are translated too; voices are kept under the
        // original names (see speakerAliasesBetween).
        storySpeakerAliasesRef.current = speakerAliasesBetween(storyData, translated.project.story);
        return translated.project.story;
      }
    }

    storySpeakerAliasesRef.current = {};
    return storyData;
  }, [state.beats, state.clusters, state.title, state.author, state.story, translationState.activeLanguage, translationState.translations]);

  // Toggle preview window (separate window mode)
  const handleTogglePreviewWindow = useCallback(() => {
    if (state.beats.length === 0) {
      notify.info('Add some beats to your story first \u2014 then the preview has something to play.');
      return;
    }

    if (previewWindowManager.isWindowOpen()) {
      previewWindowManager.close();
    } else {
      // Serialize story data for the preview window
      const storyData = getSerializedStoryData();

      // Apply character-level translations for preview
      let translatedChars = characters;
      if (translationState.activeLanguage) {
        const resource = translationState.translations.find(
          t => t.languageCode === translationState.activeLanguage
        );
        if (resource) {
          const wrapped = { project: { story: { characters } } };
          const translated = applyTranslationResource(wrapped, resource);
          translatedChars = translated.project?.story?.characters ?? characters;
        }
      }

      previewWindowManager.open({
        storyData,
        settings: globalSettings,
        rolePreviewCasting,
        assets: assets,
        characters: translatedChars,
        speakerAliases: { ...storySpeakerAliasesRef.current, ...speakerAliasesBetween(characters, translatedChars) },
        speakers: storySpeakersRef.current,
        emotionPalette: emotionPalette,
        traitModulations: traitModulations,
        themeAssets: themeAssets,
        // The selection still travels (it names the preview's "From «beat»"
        // button) but no longer decides the start mode — plain open plays
        // from the beginning.
        beatId: selectedBeat?.id,
        activeLanguage: translationState.activeLanguage ?? null,
        uiStrings: translationState.activeLanguage
          ? stagedUiStringsFrom(translationState.translations.find(t => t.languageCode === translationState.activeLanguage))
          : null,
      });
    }
  }, [state.beats, selectedBeat, assets, characters, emotionPalette, traitModulations, themeAssets, getSerializedStoryData, globalSettings, translationState.activeLanguage, translationState.translations]);

  // Keyboard shortcut for preview window (Ctrl/Cmd+Shift+P)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'p' || e.key === 'P')) {
        e.preventDefault();
        handleTogglePreviewWindow();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleTogglePreviewWindow]);

  // Auto-reload preview window when story changes (debounced)
  const previewUpdateTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    // Only send updates if preview window is open
    if (!previewWindowOpen) return;

    // Clear any pending update
    if (previewUpdateTimeoutRef.current) {
      clearTimeout(previewUpdateTimeoutRef.current);
    }

    // Debounce updates to avoid flooding
    previewUpdateTimeoutRef.current = setTimeout(() => {
      const storyData = getSerializedStoryData();
      // Apply character-level translations (counter displayNames, inventory displayNames)
      let translatedCharacters = characters;
      if (translationState.activeLanguage) {
        const resource = translationState.translations.find(
          t => t.languageCode === translationState.activeLanguage
        );
        if (resource) {
          const wrapped = { project: { story: { characters } } };
          const translated = applyTranslationResource(wrapped, resource);
          translatedCharacters = translated.project?.story?.characters ?? characters;
        }
      }

      previewWindowManager.sendUpdate({
        storyData,
        settings: globalSettings,
        projectSettings: { width: projectSettings.width, height: projectSettings.height },
        assets: assets,
        characters: translatedCharacters,
        speakerAliases: { ...storySpeakerAliasesRef.current, ...speakerAliasesBetween(characters, translatedCharacters) },
        speakers: storySpeakersRef.current,
        emotionPalette: emotionPalette,
        traitModulations: traitModulations,
        themeAssets: themeAssets,
        beatId: selectedBeat?.id,
        activeLanguage: translationState.activeLanguage ?? null,
        uiStrings: translationState.activeLanguage
          ? stagedUiStringsFrom(translationState.translations.find(t => t.languageCode === translationState.activeLanguage))
          : null,
      });
      console.log('[App] Sent auto-reload update to preview window');
    }, 300);

    return () => {
      if (previewUpdateTimeoutRef.current) {
        clearTimeout(previewUpdateTimeoutRef.current);
      }
    };
  }, [previewWindowOpen, state.beats, state.connections, globalSettings, assets, characters, emotionPalette, traitModulations, themeAssets, getSerializedStoryData, translationState.activeLanguage, selectedBeat]);

  // Auto-navigate preview to selected beat
  useEffect(() => {
    if (!previewWindowOpen || !selectedBeat) return;

    previewWindowManager.navigateToBeat(selectedBeat.id);
  }, [previewWindowOpen, selectedBeat]);

  // Auto-reload the pop-out Debug window when the authored story changes,
  // so Reachability / Path Analysis / Story Logic stay in sync with edits.
  useEffect(() => {
    if (!showDebugPanel) return;
    const timeout = setTimeout(() => {
      const storyData = getSerializedStoryData();
      debugWindowManager.sendStoryUpdate(
        storyData as unknown as import('./services/PreviewWindowManager').SerializedStoryData,
        { settings: globalSettings, characters, emotionPalette, traitModulations, assetIds: debugAssetIds, projectId: currentProject?.id },
      );
    }, 300);
    return () => clearTimeout(timeout);
  }, [showDebugPanel, state.beats, state.connections, getSerializedStoryData, globalSettings, characters, emotionPalette, traitModulations, debugAssetIds, currentProject?.id]);

  // Asset and character handlers
  const handleAssetSelect = useCallback((type: 'background' | 'character' | 'prop' | 'sound', callback: (asset: Asset) => void) => {
    // Implement asset selection modal
    console.log('Asset select for type:', type);
  }, []);

  const handleAssetAdd = useCallback(async (asset: Asset) => {
    console.log('[App] handleAssetAdd CALLED with asset:', asset.name, asset.id);

    if (!currentProject) {
      console.warn('[App] handleAssetAdd - No current project, skipping storage');
      setAssets(prev => [...prev, asset]);
      markChanged();
      return true;
    }

    console.log('[App] handleAssetAdd - Current project:', currentProject.id);

    try {
      // Extract blob from asset and convert to stored format
      console.log('[App] handleAssetAdd - Extracting blob...');
      const blob = await extractBlobFromAsset(asset);
      console.log('[App] handleAssetAdd - Blob extracted, size:', blob.size);

      const storedAsset = await assetToStored(asset, currentProject.id, blob);
      console.log('[App] handleAssetAdd - Converted to stored format');

      // Save to storage using HybridStorageAdapter (v2 schema with asset-metadata)
      const hybridStorage = getStorageAdapter();
      console.log('[App] handleAssetAdd - Got HybridStorageAdapter');
      await hybridStorage.initialize();
      console.log('[App] handleAssetAdd - Storage initialized, saving asset...');

      const LARGE_FILE_THRESHOLD = 5 * 1024 * 1024; // 5MB
      const isElectron = !!(window as any).electronAPI?.fs;
      const isLargeFile = blob.size > LARGE_FILE_THRESHOLD;
      const isIndexedDBProject = currentProject.storageFormat !== 'directory';

      // Route large files to external folder in Electron IndexedDB projects
      if (isLargeFile && isElectron && isIndexedDBProject) {
        let assetsPath = currentProject.assetsPath;

        if (!assetsPath) {
          // Prompt user to designate an assets folder
          const api = (window as any).electronAPI;
          const sizeMB = (blob.size / (1024 * 1024)).toFixed(1);

          const msgResult = await api.dialog?.message?.({
            type: 'question',
            title: 'Large File Detected',
            message: `"${asset.name}" is ${sizeMB} MB`,
            detail: 'Large files need to be stored in a project folder on disk.\n\nPlease choose a folder for this project\'s assets.',
            buttons: ['Choose Folder', 'Cancel'],
            defaultId: 0,
            cancelId: 1,
          });

          if (msgResult?.response === 0) {
            // User chose to pick a folder
            const folderResult = await api.dialog?.open?.({
              properties: ['openDirectory', 'createDirectory'],
            });

            if (!folderResult?.canceled && folderResult?.filePaths?.[0]) {
              assetsPath = folderResult.filePaths[0];
              // Save assetsPath on the project
              updateMetadata({ assetsPath });
              console.log('[App] handleAssetAdd - User set assetsPath:', assetsPath);
            }
          }
        }

        if (assetsPath) {
          // Save to external folder
          await hybridStorage.saveAssetToExternalFolder(storedAsset, assetsPath);
          setAssets(prev => [...prev, asset]);
          markChanged();
          console.log('[App] handleAssetAdd - Asset saved to external folder:', asset.name);
          return true;
        }
        // User cancelled — don't import the large file
        console.log('[App] handleAssetAdd - Large file import cancelled by user');
        return false;
      }

      await hybridStorage.saveAsset(storedAsset);

      setAssets(prev => [...prev, asset]);
      markChanged();
      console.log('[App] handleAssetAdd - Asset saved to storage:', asset.name);
      return true;
    } catch (err) {
      console.error('[App] handleAssetAdd - Error saving asset:', err);
      // It can still be used until the project is closed, but it was not
      // stored: say so instead of letting it vanish on the next reopen.
      notify.error(`${asset.name} could not be stored and will be missing when you reopen the project. Try adding it again.`, { detail: errorMessage(err) });
      setAssets(prev => [...prev, asset]);
      markChanged();
      return true;
    }
  }, [currentProject, markChanged, updateMetadata]);

  const handleAssetRemove = useCallback(async (assetId: string) => {
    try {
      // Delete from storage using HybridStorageAdapter (clears IndexedDB metadata)
      const storage = getStorageAdapter();
      await storage.initialize();
      await storage.deleteAsset(assetId);
      console.log('[App] handleAssetRemove - Asset deleted from storage:', assetId);
    } catch (err) {
      console.error('[App] handleAssetRemove - Error deleting asset:', err);
    }

    // For directory projects, also remove the binary on disk + manifest entry.
    // Without this, the file lingers in the working tree and gets re-pushed
    // to git on the next commit even though the user deleted it from the UI.
    try {
      await deleteAssetFromDirectory(assetId);
    } catch (err) {
      console.warn('[App] handleAssetRemove - directory cleanup failed:', err);
    }

    // Always update local state
    setAssets(prev => prev.filter(a => a.id !== assetId));
    markChanged();
  }, [markChanged, deleteAssetFromDirectory]);

  // Asset Manager ▸ "Use on all N beats": swap one sound or picture for
  // another on every beat, as one undo step (a lost sound used on hundreds
  // of beats can't be re-picked beat by beat).
  const handleReplaceAssetEverywhere = useCallback(async (fromId: string, toId: string) => {
    const beatsNow = (beatsRef.current || state.beats) as any[];
    const edits = planAssetReplace(beatsNow, fromId, toId);
    if (!edits.length) return;
    const cmds = edits.map((e) => new UpdateBeatCommand(e.beatId, e.oldValues as any, e.updates as any, stableMutations.current));
    const name = assets.find((a) => a.id === toId)?.name ?? toId;
    await getCommandManager().execute(cmds.length === 1 ? cmds[0] : new BatchCommand(cmds, `Use ${name} on ${cmds.length} beats`));
    markChanged();
    notify.success(`${name} is now used on ${edits.length === 1 ? '1 beat' : `${edits.length} beats`}. Undo puts the old one back.`);
  }, [state.beats, assets, markChanged]);

  const handleAssetUpdate = useCallback((assetId: string, updates: Partial<Asset>) => {
    setAssets(prev => prev.map(a => a.id === assetId ? { ...a, ...updates } : a));
    markChanged();
  }, [markChanged]);

  // Apply a character list update without touching the command history.
  // Used as the mutation callback by UpdateCharactersCommand.
  const applyCharactersChange = useCallback((newCharacters: Character[]) => {
    setCharacters(newCharacters);
    markChanged();

    // Sync character name translations to translation resources:
    // Update both the character displayName entry AND all speaker references
    for (let i = 0; i < newCharacters.length; i++) {
      const char = newCharacters[i];
      if (!char.translations) continue;
      const displayNameKey = `project.story.characters.${i}.displayName`;
      for (const [langCode, val] of Object.entries(char.translations)) {
        if (!val.displayName) continue;
        // Update the character's own displayName entry
        translationActions.updateTranslation(langCode, displayNameKey, val.displayName);
        // Update all speaker entries that reference this character
        const resource = translationState.translations.find(t => t.languageCode === langCode);
        if (resource) {
          for (const [key, entry] of Object.entries(resource.strings)) {
            if (key.endsWith('.speaker') && resource._sourceSnapshot?.[key] === char.displayName) {
              if (entry.value !== val.displayName) {
                translationActions.updateTranslation(langCode, key, val.displayName);
              }
            }
          }
        }
      }
    }
  }, [markChanged, translationActions, translationState.translations]);

  // Stable mutation ref so undo/redo always sees the latest applyCharactersChange
  const charactersMutationsRef = useRef({ setCharacters: applyCharactersChange });
  useEffect(() => {
    charactersMutationsRef.current.setCharacters = applyCharactersChange;
  }, [applyCharactersChange]);

  const handleCharactersChange = useCallback((newCharacters: Character[]) => {
    // Snapshot previous characters BEFORE applying, so undo can restore them.
    const oldCharacters = characters;
    const renames = detectRenames(oldCharacters, newCharacters);

    if (renames.length === 0) {
      applyCharactersChange(newCharacters);
      const cmd = new UpdateCharactersCommand(
        oldCharacters,
        newCharacters,
        charactersMutationsRef.current,
        'Edit characters'
      );
      getCommandManager().pushWithoutExecute(cmd);
      return;
    }

    // Rename (UX-Eval B12): the character change, every linked speaker copy
    // that now shows a stale name, and the TTS voice assignment move together
    // as ONE undoable step. Free-text mentions of the old name are offered
    // afterwards, never changed silently.
    const beatsNow = (beatsRef.current || state.beats) as any[];
    const commands: any[] = [
      new UpdateCharactersCommand(oldCharacters, newCharacters, charactersMutationsRef.current, 'Edit characters'),
    ];
    const plan = new Map<string, { speaker?: string; parameters?: Record<string, any> }>();
    for (const r of renames) {
      for (const [beatId, updates] of planLinkedSpeakerRefresh(beatsNow, r.after)) {
        const merged = plan.get(beatId) || {};
        plan.set(beatId, { ...merged, ...updates });
      }
    }
    for (const [beatId, updates] of plan) {
      const beat = beatsNow.find((b) => b.id === beatId);
      if (!beat) continue;
      const oldValues: Record<string, any> = {};
      for (const key of Object.keys(updates)) {
        const val = (beat as any)[key];
        oldValues[key] = (val && typeof val === 'object') ? structuredClone(val) : val;
      }
      commands.push(new UpdateBeatCommand(beatId, oldValues, updates as any, stableMutations.current));
    }
    const currentSettings = globalSettingsRef.current ?? globalSettings;
    const voices = currentSettings?.tts?.speakerVoices as Record<string, Record<string, string>> | undefined;
    const movedVoices = renameSpeakerVoices(voices, renames);
    if (currentSettings && movedVoices !== voices) {
      commands.push(new UpdateGlobalSettingsCommand(
        currentSettings,
        { ...currentSettings, tts: { ...currentSettings.tts, speakerVoices: movedVoices } } as GlobalSettings,
        globalSettingsMutationsRef.current,
        'Move voice to renamed character'
      ));
    }
    const label = renames.length === 1
      ? `Rename ${renames[0].oldLabel} to ${renames[0].newLabel}`
      : `Rename ${renames.length} characters`;
    void getCommandManager().execute(new BatchCommand(commands, label));
    console.log(`[App] ${label}: ${plan.size} linked beat(s) refreshed${movedVoices !== voices ? ', voice moved' : ''}`);

    // Free-text references that still spell the OLD name: offer to link them
    // (existing bulk-relink prompt). One rename at a time — the common case.
    const r = renames[0];
    const matches = findReferencesByName(
      beatsNow,
      { id: r.after.id, name: r.before.name, displayName: r.before.displayName },
      newCharacters as any,
    );
    if (matches.length > 0) {
      setBulkRelink({ character: r.after, matches, renamedFrom: r.oldLabel });
    }
  }, [characters, applyCharactersChange, state.beats, globalSettings]);

  // Apply a global-settings update without touching the command history.
  // Used as the mutation callback by UpdateGlobalSettingsCommand.
  const applyGlobalSettingsChange = useCallback((newSettings: GlobalSettings) => {
    setGlobalSettings(newSettings);
    // CRITICAL: Also persist to project immediately, not just React state
    // This ensures hotspot settings (showInPreview, labelDisplay) and other
    // global settings are saved when user clicks "Save Settings"
    updateGlobalSettings(newSettings);
    markChanged();
  }, [updateGlobalSettings, markChanged]);

  const globalSettingsMutationsRef = useRef({ setGlobalSettings: applyGlobalSettingsChange });
  useEffect(() => {
    globalSettingsMutationsRef.current.setGlobalSettings = applyGlobalSettingsChange;
  }, [applyGlobalSettingsChange]);

  /** Characters ▸ Items: the project's item list, one undo step per change. */
  const handleProjectItemsChange = useCallback((items: NonNullable<GlobalSettings['items']>) => {
    const oldSettings = globalSettingsRef.current ?? globalSettings;
    const newSettings = { ...oldSettings, items } as GlobalSettings;
    applyGlobalSettingsChange(newSettings);
    getCommandManager().pushWithoutExecute(new UpdateGlobalSettingsCommand(
      oldSettings, newSettings, globalSettingsMutationsRef.current, 'Change items',
    ));
  }, [globalSettings, applyGlobalSettingsChange]);

  // Apply edited project settings as one undo step. A role whose id changed
  // (marked `renamedFrom` by the Roles editor) takes every reference along:
  // speakers, AI partners, ${@role…} text, Cast Role effects, conditions,
  // Choose Your Character.
  const applyEditedSettings = useCallback((edited: GlobalSettings, plainLabel = 'Update global settings') => {
    const oldSettings = globalSettingsRef.current ?? globalSettings;
    // A role whose id changed takes every reference along (speakers,
    // AI partners, ${@role…} text, Cast Role effects, conditions,
    // Choose Your Character) — one undo step with the settings.
    const renames = ((edited as any).roles ?? [])
      .filter((r: any) => r?.renamedFrom && r.id && r.renamedFrom !== r.id)
      .map((r: any) => ({ from: r.renamedFrom as string, to: r.id as string }));
    const newSettings = (edited as any).roles
      ? { ...edited, roles: (edited as any).roles.map(({ renamedFrom: _from, ...role }: any) => role) } as GlobalSettings
      : edited;
    if (renames.length === 0) {
      applyGlobalSettingsChange(newSettings);
      getCommandManager().pushWithoutExecute(new UpdateGlobalSettingsCommand(
        oldSettings,
        newSettings,
        globalSettingsMutationsRef.current,
        plainLabel
      ));
      return;
    }
    const commands: any[] = [new UpdateGlobalSettingsCommand(oldSettings, newSettings, globalSettingsMutationsRef.current, plainLabel)];
    for (const beat of (beatsRef.current || state.beats) as any[]) {
      const before: Record<string, any> = {
        speaker: beat.speaker,
        characterRef: beat.characterRef,
        parameters: beat.getParameters ? beat.getParameters() : beat.parameters,
        connections: beat.connections,
        // Requirements ("Who plays a role") live on the beat itself.
        requires: beat.requires,
      };
      let after: Record<string, any> = before;
      for (const r of renames) after = renameRoleReferences(after, r.from, r.to);
      if (after === before) continue;
      const oldValues: Record<string, any> = {};
      const newValues: Record<string, any> = {};
      for (const k of Object.keys(after)) {
        if (after[k] === before[k]) continue;
        oldValues[k] = before[k] && typeof before[k] === 'object' ? structuredClone(before[k]) : before[k];
        newValues[k] = after[k];
      }
      commands.push(new UpdateBeatCommand(beat.id, oldValues, newValues as any, stableMutations.current));
    }
    const label = renames.length === 1 ? `Rename role @${renames[0].from} to @${renames[0].to}` : `Rename ${renames.length} roles`;
    void getCommandManager().execute(new BatchCommand(commands, label));
    notify.success(`${label}: ${commands.length - 1} beat${commands.length === 2 ? '' : 's'} updated`);
  }, [globalSettings, applyGlobalSettingsChange, state.beats]);

  /** Story Data ▸ Variables: the declared variables, one undo step per change. */
  const handleProjectVariablesChange = useCallback((variables: NonNullable<GlobalSettings['variables']>) => {
    const oldSettings = globalSettingsRef.current ?? globalSettings;
    const newSettings = { ...oldSettings, variables } as GlobalSettings;
    applyGlobalSettingsChange(newSettings);
    getCommandManager().pushWithoutExecute(new UpdateGlobalSettingsCommand(
      oldSettings, newSettings, globalSettingsMutationsRef.current, 'Change variables',
    ));
  }, [globalSettings, applyGlobalSettingsChange]);

  const handleStoryCountersChange = useCallback((counters: NonNullable<GlobalSettings['counters']>) => {
    const oldSettings = globalSettingsRef.current ?? globalSettings;
    const newSettings = { ...oldSettings, counters: counters.length ? counters : undefined } as GlobalSettings;
    applyGlobalSettingsChange(newSettings);
    getCommandManager().pushWithoutExecute(new UpdateGlobalSettingsCommand(
      oldSettings, newSettings, globalSettingsMutationsRef.current, 'Change counters',
    ));
  }, [globalSettings, applyGlobalSettingsChange]);

  // The snapshot names in use, read when a Save / Restore Snapshot field is shown.
  const readSnapshotUse = useCallback(() => snapshotUse(beatsRef.current), []);

  // Where the story starts, for the flowchart's marker and its
  // "Start the story here" menu item.
  const storyStartBeatId = useMemo(
    () => resolveStoryStart(state.beats, globalSettings?.debug?.firstbeat),
    [state.beats, globalSettings?.debug?.firstbeat],
  );
  // The value changes only when the start does: every beat on the
  // flowchart reads it, and typing in a beat must not redraw them all.
  const applyEditedSettingsRef = useRef(applyEditedSettings);
  applyEditedSettingsRef.current = applyEditedSettings;
  const storyStart = useMemo(() => ({
    startBeatId: storyStartBeatId,
    setStartBeat: (beatId: string) => {
      const old = globalSettingsRef.current;
      if (!old) return;
      applyEditedSettingsRef.current({ ...old, debug: { ...old.debug, firstbeat: beatId } } as GlobalSettings, 'Set where the story starts');
    },
  }), [storyStartBeatId]);

  // Cast roles are edited in the Characters window (they are a statement
  // about characters); they stay in the project's settings.
  const handleProjectRolesChange = useCallback((roles: NonNullable<GlobalSettings['roles']>) => {
    const oldSettings = globalSettingsRef.current ?? globalSettings;
    applyEditedSettings({ ...oldSettings, roles } as GlobalSettings, 'Change roles');
  }, [globalSettings, applyEditedSettings]);

  // The theme's pictures and fonts go into the project once — when a theme
  // is applied, or when a project whose theme is in this computer's library
  // opens without them — so the editor, the Preview, exports and other
  // computers all show the same thing (utils/themeGraphics.ts). A theme that
  // isn't installed here leaves the project as it is.
  const themeCopyKeyRef = useRef<string | null>(null);
  useEffect(() => {
    const projectId = currentProject?.id;
    if (!projectId || !currentThemeId || assetsLoadedFor !== projectId) return;
    if (globalSettings.themeGraphics?.fromThemeId === currentThemeId) return;
    const key = `${projectId}|${currentThemeId}`;
    if (themeCopyKeyRef.current === key) return;
    themeCopyKeyRef.current = key;
    void (async () => {
      try {
        const service = getThemeService();
        await service.initialize();
        const plan = await planThemeCopy(currentThemeId, service, assetsRef.current);
        if (!plan || currentProjectRef2.current?.id !== projectId) return;
        // Settings closed with Cancel meanwhile: the theme was put back.
        if (currentThemeIdRef.current !== currentThemeId) return;
        const now = globalSettingsRef.current;
        if (!now || (!plan.themeGraphics && !now.themeGraphics)) return;
        for (const asset of plan.newAssets) await handleAssetAdd(asset);
        if (currentThemeIdRef.current !== currentThemeId) return;
        const { themeGraphics: _old, ...rest } = now;
        applyGlobalSettingsChange((plan.themeGraphics ? { ...rest, themeGraphics: plan.themeGraphics } : rest) as GlobalSettings);
        if (plan.newAssets.length > 0) {
          notify.info(`The theme's pictures and fonts are now part of this project (${plan.newAssets.map((a) => a.name).join(', ')}).`);
        }
      } catch (err) {
        console.warn('[App] Could not copy the theme into the project:', err);
      } finally {
        // Only one copy at a time; a later save from the Settings window
        // (its own copy of the settings, from before) may drop the link
        // again — then it is made again from the pictures now in the project.
        themeCopyKeyRef.current = null;
      }
    })();
  }, [currentProject?.id, currentThemeId, assetsLoadedFor, globalSettings.themeGraphics?.fromThemeId, handleAssetAdd, applyGlobalSettingsChange]);

  // P2.5 — the Visual Editor's orientation indicator/setter writes
  // project.orientation through the app event bus (same pattern as other
  // asaps: cross-component actions) so it doesn't need a setter prop
  // drilled through WorkspaceView.
  useEffect(() => {
    const handler = (e: Event) => {
      const o = (e as CustomEvent).detail?.orientation;
      if (o !== 'flexible' && o !== 'portrait' && o !== 'landscape') return;
      const base = globalSettingsRef.current ?? globalSettings;
      if (!base) return;
      applyGlobalSettingsChange({
        ...base,
        project: { ...(base as any).project, orientation: o },
      } as GlobalSettings);
    };
    window.addEventListener('asaps:setProjectOrientation', handler);
    return () => window.removeEventListener('asaps:setProjectOrientation', handler);
  }, [applyGlobalSettingsChange, globalSettings]);

  const handleOpenCharacterManager = useCallback((callback?: (character: Character) => void) => {
    // Store the callback so we can call it when a character is selected.
    // Guard against non-function args (e.g. a click event leaking in when a
    // button wires onClick={onCharacters}) — a truthy non-function here would
    // switch the manager into selection mode and then throw on select.
    characterSelectionCallbackRef.current =
      typeof callback === 'function' ? callback : null;
    setShowCharacterManager(true);
  }, []);

  const handleCloseCharacterManager = useCallback(() => {
    setShowCharacterManager(false);
    characterSelectionCallbackRef.current = null;
  }, []);

  // Step 1.d.5 — when the Manager creates a character via the
  // "Define '<name>' as a Character" prefill flow, scan the project for
  // free-text references to that name and offer a one-click bulk re-link
  // via BulkRelinkDialog. If no references exist, no dialog is shown.
  const handleCharacterCreated = useCallback((newChar: Character, sourceName: string) => {
    const matches = findReferencesByName(
      beatsRef.current as any,
      newChar,
      [...characters, newChar] as any,
    );
    if (matches.length === 0) return;
    setBulkRelink({ character: newChar, matches });
  }, [characters]);

  const handleBulkRelinkConfirm = useCallback(() => {
    if (!bulkRelink) return;
    // Apply each match's update via actions.updateBeat. We compute the new
    // beats array via relinkReferences and emit one updateBeat per affected
    // beat with the changed top-level fields and parameters.
    const beatsBefore = beatsRef.current as any;
    const beatsAfter = relinkReferences(beatsBefore, bulkRelink.matches, bulkRelink.character);
    const updateById = new Map<string, any>();
    for (let i = 0; i < beatsAfter.length; i++) {
      if (beatsAfter[i] !== beatsBefore[i]) {
        updateById.set(beatsAfter[i].id, beatsAfter[i]);
      }
    }
    // One undoable step for the whole relink.
    const commands: any[] = [];
    for (const [id, updated] of updateById) {
      const updates: Record<string, any> = {};
      if (updated.speaker !== undefined) updates.speaker = updated.speaker;
      if (updated.characterRef !== undefined) updates.characterRef = updated.characterRef;
      if (updated.parameters) updates.parameters = updated.parameters;
      const before = beatsBefore.find((b: any) => b.id === id);
      const oldValues: Record<string, any> = {};
      for (const key of Object.keys(updates)) {
        const val = before ? (before as any)[key] : undefined;
        oldValues[key] = (val && typeof val === 'object') ? structuredClone(val) : val;
      }
      commands.push(new UpdateBeatCommand(id, oldValues, updates as any, stableMutations.current));
    }
    if (commands.length > 0) {
      const name = bulkRelink.character.displayName || bulkRelink.character.name || bulkRelink.character.id;
      void getCommandManager().execute(new BatchCommand(commands, `Link ${commands.length} reference${commands.length === 1 ? '' : 's'} to ${name}`));
      markChanged();
    }
    setBulkRelink(null);
  }, [bulkRelink, markChanged]);

  const handleOpenAssetManager = useCallback(() => {
    setShowAssetManager(true);
  }, []);

  const handleCloseAssetManager = useCallback(() => {
    setShowAssetManager(false);
  }, []);

  const handleOpenSettings = useCallback(() => {
    setShowSettings(true);
  }, []);

  const handleCloseSettings = useCallback(() => {
    setShowSettings(false);
  }, []);

  /**
   * Phase 1 — handle a layout-mode change request from Settings.
   * Runs the appropriate migrator on a copy of the beats, shows a
   * confirmation with the per-beat summary, then commits both the
   * setting and the migrated beats in one user-visible step.
   */
  const handleRequestLayoutModeChange = useCallback(async (target: 'fixed' | 'responsive') => {
    const current = resolveLayoutMode(globalSettings, state.beats);
    if (current === target) return;
    const projectWidth = globalSettings?.project?.width || 1024;
    const projectHeight = globalSettings?.project?.height || 768;

    const result = target === 'responsive'
      ? migrateFixedToResponsive(state.beats, projectWidth, projectHeight)
      : migrateResponsiveToFixed(
          state.beats,
          (beat, params, stage) => {
            try {
              const created = initializeLocationsFromSchema(beat as any, params, stage);
              return Array.isArray(created) ? created : [];
            } catch (err) {
              console.warn('[layoutMigrator] initializeLocationsFromSchema failed', err);
              return [];
            }
          },
          projectWidth,
          projectHeight
        );

    const targetLabel = target === 'responsive' ? 'Responsive layout' : 'Fixed canvas';
    const changeCount = result.summary.length;
    const preview = result.summary.slice(0, 8)
      .map(s => `  • ${s.beatName || s.beatType} (${s.beatId}): ${s.detail}`)
      .join('\n');
    const overflow = result.summary.length > 8
      ? `\n  …and ${result.summary.length - 8} more`
      : '';
    const message =
      (changeCount > 0
        ? `${changeCount} beat${changeCount === 1 ? '' : 's'} will be migrated:\n${preview}${overflow}\n\n`
        : 'No beats need changes \u2014 only the project setting changes.\n\n') +
      'Undo reverts it, but the migration rewrites element positions \u2014 make sure you have a save.';
    // Layout-mode switch is one of the few decisions that earns a modal (§3.6).
    if (!(await confirmAction({ title: `Switch to ${targetLabel}?`, message, confirmLabel: `Switch to ${targetLabel}` }))) return;

    const oldSettings = globalSettings;
    const newSettings: any = {
      ...oldSettings,
      project: { ...oldSettings?.project, layoutMode: target },
    };
    // The setting and the migrated beats are ONE undo step. The beats used
    // to be written with actions.updateBeat (outside the history), so Undo
    // put back only the setting; a project with no stored mode then
    // re-inferred the new mode from the migrated beats and stayed switched.
    const cmds: Command[] = [new UpdateGlobalSettingsCommand(
      oldSettings,
      newSettings,
      globalSettingsMutationsRef.current,
      `Switch to ${targetLabel}`
    )];
    // Beats with no entry in summary were unchanged; only touch the ones
    // the migrator marked.
    const touched = new Set(result.summary.map(s => s.beatId));
    for (const beat of result.applied) {
      const id = (beat as any).id;
      if (!touched.has(id)) continue;
      const currentBeat = state.beats.find(b => b.id === id);
      if (!currentBeat) continue;
      // The migrator may rewrite parameters (choice.hotspot
      // normalization, waypoint percent enrichment), set
      // slotAnimations (translated slot paths), and update the
      // per-element AnimationPath list. We must forward ALL of these
      // — passing only locations/slotIntent silently dropped the
      // hotspot conversion and animation enrichments.
      const next = beat as any;
      const updates: Record<string, any> = {
        locations: next.locations,
        slotIntent: next.slotIntent,
        slotAnimations: next.slotAnimations,
        spatialAnimations: next.spatialAnimations,
        // Direct fields on Beat — Object.assign sets them in place
        // (per-beat updateParameters() doesn't surface these).
        //
        // CRITICAL: the migrator stores the enriched waypoints (with
        // xPercent/yPercent) in `nextParams.animations`. `next.animations`
        // comes from `{...beat}` and is the ORIGINAL un-enriched array.
        // Read parameters.animations FIRST so the engine sees the
        // percent-aware waypoints; falling back to next.animations only
        // when params didn't have any.
        animations: next.parameters?.animations ?? next.animations,
        parameters: next.parameters,
      };
      const oldValues: Record<string, any> = {};
      for (const key of Object.keys(updates)) {
        const val = key === 'parameters' && typeof (currentBeat as any).getParameters === 'function'
          ? (currentBeat as any).getParameters()
          : (currentBeat as any)[key];
        oldValues[key] = (val && typeof val === 'object') ? structuredClone(val) : val;
      }
      cmds.push(new UpdateBeatCommand(id, oldValues, updates as any, stableMutations.current));
    }
    await getCommandManager().execute(cmds.length === 1 ? cmds[0] : new BatchCommand(cmds, `Switch to ${targetLabel}`));
    if (changeCount > 0) markChanged();
  }, [globalSettings, state.beats, markChanged]);

  /**
   * Handle manual save - for untitled projects, this shows the Save Project dialog
   */
  const handleSave = useCallback(async () => {
    console.log('[App] handleSave called - isUntitledProject:', isUntitledProject, 'currentProject:', currentProject?.id, 'should open dialog:', isUntitledProject || !currentProject);
    // CRITICAL FIX: Also show dialog if there's no current project at all
    // This handles the edge case where initialization failed to create a project
    if (isUntitledProject || !currentProject) {
      // For untitled projects or missing project, show the Save Project dialog
      console.log('[App] Opening SaveProjectDialog for untitled/missing project');
      setShowSaveProjectDialog(true);
    } else {
      // For named projects, just save now
      console.log('[App] Saving named project now');
      try {
        await saveNow();
        console.log('[App] Save completed');
      } catch (error) {
        console.error('[App] Save failed:', error);
      }
    }
  }, [isUntitledProject, currentProject, saveNow]);

  /**
   * Handle Save Project - shows dialog for naming untitled project
   */
  const handleSaveProject = useCallback(() => {
    setShowSaveProjectDialog(true);
  }, []);

  /**
   * Handle confirming Save Project dialog - saves current work as named project
   */
  const handleSaveProjectConfirmed = useCallback(async (name: string, description?: string) => {
    try {
      // CRITICAL FIX: If there's no current project (initialization failed),
      // create one first with the current beats, then save it
      if (!currentProject) {
        console.log('[App] No current project - creating new project with current beats:', name);

        // Create a new project first
        const newProjectId = await createProject(name, description);
        console.log('[App] Created new project:', newProjectId);

        // Sync the current beats to the project
        syncProjectData();

        // Mark as NOT untitled since we just named it
        setIsUntitledProject(false);

        // Wait for sync to propagate then save directly to storage
        // Using a small delay to ensure the project ref is updated
        await new Promise(resolve => setTimeout(resolve, 100));

        // Get the updated project from storage manager and save it
        // This bypasses the auto-save protections (isDefaultProject check)
        // which are meant for auto-save, not explicit manual saves
        const result = await storage.getProject(newProjectId);
        if (result.success && result.data) {
          const updatedProject = { ...result.data, modifiedAt: new Date() };
          await storage.updateProject(updatedProject);
          console.log('[App] Saved beats to new project');
        }

        notify.success(`Project saved as "${name}".`);
        return;
      }

      // ONE-NAME MODEL: the dialog is a project-name edit point, so the
      // story title must follow — the model syncs name from title on every
      // save, and a dialog that only renamed the project was silently
      // reverted by the next sync (found live: typed "Inversion Test
      // Alpha", row said "My Interactive Story" a second later). Same
      // convergence rule as the Browser card's rename-in-place.
      actions.setTitle(name);
      await saveCurrent(name, description);
      notify.success(`Project saved as "${name}".`);
    } catch (error) {
      console.error('Failed to save project:', error);
      notify.error('Could not save the project. Please try again.', { detail: errorMessage(error) });
    }
  }, [saveCurrent, currentProject, createProject, syncProjectData, setIsUntitledProject, storage, actions]);

  /**
   * Handle closing Save Project dialog
   */
  const handleCloseSaveProjectDialog = useCallback(() => {
    setShowSaveProjectDialog(false);
  }, []);

  /**
   * Show import conflict modal and wait for user response (replaces window.prompt())
   */
  const showImportConflictPrompt = useCallback((label: string, defaultValue: string): Promise<string | null> => {
    return new Promise((resolve) => {
      setImportConflictLabel(label);
      setImportConflictDefault(defaultValue);
      importConflictResolverRef.current = resolve;
      setShowImportConflictModal(true);
    });
  }, []);

  /**
   * Handle import conflict modal confirmation
   */
  const handleImportConflictConfirm = useCallback((value: string) => {
    setShowImportConflictModal(false);
    if (importConflictResolverRef.current) {
      importConflictResolverRef.current(value);
      importConflictResolverRef.current = null;
    }
  }, []);

  /**
   * Handle import conflict modal cancellation
   */
  const handleImportConflictCancel = useCallback(() => {
    setShowImportConflictModal(false);
    if (importConflictResolverRef.current) {
      importConflictResolverRef.current(null);
      importConflictResolverRef.current = null;
    }
  }, []);

  /**
   * Handle cluster name modal confirmation
   */
  const handleClusterNameConfirm = useCallback((clusterName: string) => {
    setShowClusterNameModal(false);
    const newCluster = {
      id: `cluster_${Date.now()}`,
      name: clusterName.trim(),
      type: 'spatial' as const,
      containerPosition: { x: 100, y: 100 },
      containerBounds: { width: 400, height: 300 },
      isExpanded: true,
    };
    actions.addCluster(newCluster);
    markChanged();
  }, [actions, markChanged]);

  // Create a Story object for preview
  const getStoryForPreview = useCallback((): Story => {
    // Determine firstBeatId: prefer debug.firstbeat from global settings (user-configured),
    // then story metadata, then let Story auto-detect (prefers titleScreen beats).
    // Using beats[0] as fallback is WRONG because the beats array is sorted alphabetically.
    const settingsFirstBeat = globalSettings?.debug?.firstbeat;
    const knownFirstBeatId = settingsFirstBeat || (state.story as any)?.getFirstBeatId?.() || (state.story as any)?.metadata?.firstBeatId || (state.story as any)?.firstBeatId;

    const story = new Story({
      title: state.title,
      author: state.author || 'Unknown',
      firstBeatId: knownFirstBeatId || undefined,
    });

    // Apply project-level emotion palette so runtime fireEmotion uses the
    // author's weights/decay rates rather than defaults.
    story.setEmotionPalette(emotionPalette);
    // Apply project-level trait → emotion modulation table so per-character
    // traits scale incoming deltas as authored.
    story.setTraitModulations(traitModulations);

    state.beats.forEach(beat => {
      story.addBeat(beat);
    });

    // If no firstBeatId was known, let Story auto-detect now that beats are added
    // and write it back to metadata so getFirstBeatId() returns consistently
    if (!knownFirstBeatId) {
      const detected = story.getFirstBeatId();
      if (detected) {
        story.setFirstBeatId(detected);
      }
    }

    return story;
  }, [state, globalSettings, emotionPalette, traitModulations]);

  /**
   * Check if the current project is a "default empty" project
   * (has only the 3 default beats with default IDs AND default content)
   *
   * This is used to auto-discard empty untitled projects without prompting.
   * We must check content, not just structure, to avoid discarding user work.
   */
  const isDefaultEmptyProject = useCallback(() => {
    if (!isUntitledProject) return false;

    // Check if we have exactly 3 beats with the default IDs
    if (state.beats.length !== 3) return false;

    const beatIds = state.beats.map(b => b.id).sort();
    const defaultBeatIds = ['beat_0', 'beat_1', 'beat_2'];

    // Check if beat IDs match the default ones
    if (JSON.stringify(beatIds) !== JSON.stringify(defaultBeatIds)) return false;

    // Check if beat types match the default types
    const beatTypes = state.beats.map(b => b.type).sort();
    const defaultBeatTypes = ['endScreen', 'infoText', 'titleScreen'];

    if (JSON.stringify(beatTypes) !== JSON.stringify(defaultBeatTypes)) return false;

    // CRITICAL: Also check if content matches defaults
    // This prevents discarding projects where user modified the default beats
    const defaultContent = {
      'beat_0': { title: 'My Interactive Story', author: 'Story Author', buttonText: 'Start' },
      'beat_1': { text: 'Welcome to your interactive story. This is where your narrative begins...', buttonText: 'Continue' },
      'beat_2': { message: 'The End', showRestart: true, showCredits: false }
    };

    for (const beat of state.beats) {
      const params = beat.getParameters?.() || {};
      const expectedContent = defaultContent[beat.id as keyof typeof defaultContent];

      if (!expectedContent) continue;

      // Check each expected property
      for (const [key, expectedValue] of Object.entries(expectedContent)) {
        const actualValue = params[key];
        if (actualValue !== expectedValue) {
          // Content has been modified - this is NOT a default empty project
          return false;
        }
      }

      // Check if beat has any visual elements (characters, props, animations)
      if (beat.locations && beat.locations.size > 0) {
        return false; // Has visual elements - not empty
      }
      if (beat.animations && beat.animations.length > 0) {
        return false; // Has animations - not empty
      }
    }

    // Also check for connections beyond the starter's own three (Start,
    // Finish, Restart). Older untitled starters have two.
    if (state.connections.length > 3) {
      return false;
    }

    return true;
  }, [isUntitledProject, state.beats, state.connections]);

  // Save unsaved work dialog handlers
  const handleShowSaveDialog = useCallback((action: string) => {
    // The untouched starter has nothing to keep: no prompt. It is NOT
    // discarded here — the author may close the picker and start writing
    // in it, and a discarded project would leave that work with nowhere to
    // be saved. Loading or creating another project removes it.
    if (isUntitledProject && isDefaultEmptyProject()) {
      return false; // Not intercepted, let Header proceed
    }

    // Any untitled project with real content gets the naming offer when the
    // author is about to leave it — not just when changes are pending.
    // Auto-save keeps untitled work in an "Untitled Project" row, so without
    // this the work survives but only ever resurfaces as a recovered row.
    if (isUntitledProject) {
      setShowSaveDialog(true);
      setPendingAction(action);
      return true; // Intercepted
    }
    return false; // Not intercepted, let Header proceed
  }, [isUntitledProject, isDefaultEmptyProject]);

  const handleSaveUnsavedWork = useCallback(async () => {
    // Hand off to the real naming dialog — the author picks the name, and
    // the named save runs the normal path (one-name model, folder adoption).
    setShowSaveDialog(false);
    setPendingAction('');
    setShowSaveProjectDialog(true);
  }, []);

  const handleDiscardUnsavedWork = useCallback(async () => {
    // Discard means discard: delete the untitled row, then put the editor
    // back on a fresh scratch project (same state as a cold start).
    const resume = pendingAction;
    setShowSaveDialog(false);
    setPendingAction('');
    try {
      await discardUntitled();
      // Clear the in-memory story BEFORE creating the fresh scratch project —
      // the load effect saves current beats into a new untitled project, so
      // leaving them in place would resurrect the story we just discarded.
      actions.clearStory();
      // Its characters, assets, settings, AI records… go with it.
      forgetOpenProject();
      // Forget the discarded project so the load effect treats the fresh
      // scratch as a cold boot (seed the starter story), not as a project
      // switch (which would load the empty row as a blank grid).
      loadedProjectIdRef.current = null;
      await createProject('Untitled Project', 'Auto-saved untitled work');
      // The author was on their way somewhere (New, or the project library):
      // take them there now that the old work is out of the way.
      if (resume === 'newProject' || resume === 'projectLibrary') {
        setResumeHeaderAction(prev => ({ action: resume, seq: (prev?.seq ?? 0) + 1 }));
      }
    } catch (error) {
      console.error('[App] Failed to discard untitled project:', error);
    }
  }, [discardUntitled, actions, createProject, forgetOpenProject, pendingAction]);

  const handleCancelSaveDialog = useCallback(() => {
    // Just close the dialog, don't execute any action
    setShowSaveDialog(false);
    setPendingAction('');
  }, []);

  /**
   * Handle renaming a project
   */
  const handleRenameProject = useCallback(async (projectId: string, newName: string) => {
    console.log('[App] handleRenameProject called - projectId:', projectId, 'newName:', newName);
    try {
      // Get the project from storage
      const getResult = await storage.getProject(projectId);
      if (!getResult.success || !getResult.data) {
        throw new Error('Failed to load project for renaming');
      }

      // Update the project — ONE-NAME MODEL: the story title is the same
      // concept as the project name, so a card rename writes both. Without
      // this, renaming the OPEN project here was silently clobbered by the
      // next auto-save (which writes the in-memory project, old name and
      // all), and renaming a closed one left its title-screen text stale.
      const project = getResult.data;
      project.name = newName;
      const story: any = project.story;
      if (story && typeof story === 'object') {
        if (story.metadata && typeof story.metadata === 'object') {
          story.metadata.title = newName;
        } else {
          story.metadata = { title: newName };
        }
        story.title = newName;
      }
      project.modifiedAt = new Date();

      // Save to storage immediately
      const updateResult = await storage.updateProject(project);
      if (!updateResult.success) {
        throw new Error('Failed to update project name in storage');
      }

      // If the renamed project is the one open in the editor, update the
      // in-memory title too — otherwise the next auto-save would write the
      // old in-memory name/title straight back over the rename.
      if (currentProject?.id === projectId) {
        actions.setTitle(newName);
      }

      console.log('[App] Project renamed successfully in storage');
    } catch (error) {
      console.error('[App] Failed to rename project:', error);
      throw error;
    }
  }, [storage, currentProject, actions]);

  /**
   * Handle AI-generated story
   */
  const handleStoryGenerated = useCallback(async (story: any) => {
    const storyTitle = story.metadata?.title || 'Generated Story';
    console.log('[App] Story generated:', storyTitle);

    // Guard (stakeholder-report finding 1): loading a generated story swaps
    // out the ENTIRE workspace. The old project stays in the library, but
    // without warning authors read the swap as "the AI deleted my beats".
    // Ask before replacing a non-empty workspace.
    const existingBeatCount = beatsRef.current.length;
    if (existingBeatCount > 0) {
      const ok = await confirmAction({
        title: `Open the generated story "${storyTitle}"?`,
        message: `It opens as a new project in place of the current workspace (${existingBeatCount} beat${existingBeatCount === 1 ? '' : 's'}). `
          + 'Your current project stays in the Project Library.',
        confirmLabel: 'Open generated story',
        cancelLabel: 'Keep current workspace',
      });
      if (!ok) {
        console.log('[App] Generated story discarded — user kept the current workspace');
        return;
      }
    }

    // Pause auto-save so the generated beats are never written into the
    // current project; resumed after the new project exists (below).
    pauseAutoSave();

    // Shared applier for both AI import paths (see applyGeneratedStory).
    // AIService.generateStory already ran the normalize pipeline.
    forgetOpenProjectRef.current({ keepSettings: true });
    const applied = await applyGeneratedStory(story, makeApplyStoryDeps(), { fallbackTitle: storyTitle });
    setGenerationReview(createGenerationReview({
      source: 'generator', title: applied.title, original: applied.original,
      findings: applied.findings, proposals: proposeFixes(applied.findings, story),
      model: getSavedAIConfig()?.model,
    }));

    markChanged();

    // Create a new project for the generated story (don't contaminate current project)
    // CRITICAL: Do NOT call syncProjectData() before createProject — it would write
    // AI-generated beats to the CURRENT project (which may be a directory/git project).
    // Instead, create the new IndexedDB project first, then sync beats to it.
    setTimeout(async () => {
      try {
        const description = story.metadata?.description || 'AI-generated interactive story';

        console.log('[App] Creating new project for generated story:', storyTitle);
        // pendingNewProjectIdRef is already 'pending' (set by the applier before the state load)
        const newProjectId = await createProject(storyTitle, description, { themeId: applied.themeIdApplied ?? undefined });
        setCurrentThemeId(applied.themeIdApplied ?? undefined);
        pendingNewProjectIdRef.current = newProjectId;
        loadedProjectIdRef.current = newProjectId;
        console.log('[App] AI story generation - Created new project:', newProjectId);

        // NOW sync beats to the new project (createProject updated currentProjectRef)
        syncProjectData();

        // Resume auto-save now that we're safely in the new project context
        resumeAutoSave();

        // Trigger an immediate save to persist beats to the new project
        markChanged();
        saveNow();

        // Trigger AI debug analysis after save completes
        runAIDebug(beatsRef.current, connectionsRef.current);
      } catch (error) {
        console.error('[App] Failed to create project for generated story:', error);
        pendingNewProjectIdRef.current = null;
        resumeAutoSave();
      }
    }, 300);
  }, [markChanged, createProject, syncProjectData, saveNow, runAIDebug, pauseAutoSave, resumeAutoSave, makeApplyStoryDeps]);

  /**
   * Handle handoff from the Ideator pop-out. The user has confirmed the
   * synthesized StoryGenerationRequest; we run it through the existing
   * story generator and then feed the result into handleStoryGenerated so
   * it flows through the same validation/theme/auto-layout path as the
   * in-app Story Generator dialog.
   *
   * Errors are alerted on the main window — the pop-out has already shown
   * a "Sent" confirmation and the user can iterate from there if needed.
   */
  const handleIdeatorSubmit = useCallback(
    async (request: StoryGenerationRequest, session?: IdeatorSessionRecord) => {
      console.log('[App] Ideator submitted request:', request);
      const aiService = getAIService();
      if (!aiService.isReady()) {
        notify.warning('AI is not set up yet. Open AI \u2192 Configure AI and add an API key, then send the Ideator request again.', { sticky: true });
        return;
      }

      try {
        const story = await aiService.generateStory(request);
        await handleStoryGenerated(story);
        // The conversation that produced the project travels with it.
        if (session) {
          ideatorSessionsRef.current = [{ ...session, handedOff: true }];
          markChanged();
        }
        ideatorWindowManager.notifyGenerationComplete();
      } catch (error) {
        console.error('[App] Ideator handoff failed:', error);
        const message = error instanceof Error ? error.message : String(error);
        ideatorWindowManager.notifyGenerationFailed(message);
        notify.error('Could not generate the story from the Ideator request.', { detail: message });
      }
    },
    [handleStoryGenerated, markChanged]
  );

  // Open the Ideator pop-out, passing the current project title and id so
  // saved sessions are scoped to this project.
  const handleOpenIdeator = useCallback(() => {
    ideatorWindowManager.open({
      projectTitle: state.title || undefined,
      projectId: currentProject?.id,
    });
  }, [state.title, currentProject?.id]);

  /**
   * Open the Co-Designer pop-out. The story snapshot travels via
   * localStorage (same-origin windows share it in web and Electron), so
   * the digest is written synchronously right before the window opens —
   * no handshake needed. Reopening (or the window's Refresh button after
   * this handler runs again) picks up the latest story state.
   */
  const coDesignerProjectRef = useRef<string | undefined>(undefined);
  const writeCoDesignerContext = useCallback((): boolean => {
    coDesignerProjectRef.current = currentProject?.id;
    try {
      // Systemic KG → structural summary: state dependencies, choice
      // inventory, narrative vectors, and flow warnings. Derived from the
      // actual graph, so it stays accurate however tight the text budget
      // gets; a few KB even for large stories.
      let structure = '';
      try {
        const kg = buildWorkspaceKG(
          state.beats as any,
          state.connections as any,
          characters as any,
          ((globalSettings as any)?.variables ?? []) as any,
          { projectId: currentProject?.id, projectName: state.title }
        );
        structure = buildStructuralSummary(kg);
      } catch (err) {
        console.warn('[App] Structural summary failed (digest continues without it):', err);
      }
      const digest = buildStoryDigest({
        title: state.title,
        beats: state.beats as any,
        characters: characters as any,
        variables: (globalSettings as any)?.variables,
        storyCounters: (globalSettings as any)?.counters,
        roles: (globalSettings as any)?.roles,
        clusters: state.clusters,
      }, { maxChars: 240_000 - structure.length - 100 });
      localStorage.setItem(
        CODESIGNER_CONTEXT_KEY,
        JSON.stringify({
          projectId: currentProject?.id,
          projectTitle: state.title || undefined,
          digest: structure ? `${digest}\n\n${structure}` : digest,
          capturedAt: Date.now(),
        })
      );
      return true;
    } catch (err) {
      console.warn('[App] Failed to write Co-Designer context:', err);
      return false;
    }
  }, [state.title, state.beats, state.connections, state.clusters, characters, globalSettings, currentProject?.id]);

  const handleOpenCoDesigner = useCallback(() => {
    writeCoDesignerContext();
    const wasOpen = coDesignerWindowManager.isWindowOpen();
    coDesignerWindowManager.open({ projectTitle: state.title || undefined });
    // Reopening a named window only changes its hash — no reload happens —
    // so an already-open pop-out keeps its old store. Push the fresh
    // snapshot at it explicitly.
    if (wasOpen) coDesignerWindowManager.notifyContextUpdated();
  }, [writeCoDesignerContext, state.title]);

  // An open Co-Designer follows a project switch: once the new project's
  // beats are on screen (state caught up with what the load effect put in
  // beatsRef), write its snapshot and tell the window, which starts a new
  // conversation for it.
  useEffect(() => {
    if (!currentProject?.id || coDesignerProjectRef.current === currentProject.id) return;
    if (!coDesignerWindowManager.isWindowOpen()) return;
    if (state.beats !== beatsRef.current || loadedProjectIdRef.current !== currentProject.id) return;
    if (writeCoDesignerContext()) coDesignerWindowManager.notifyContextUpdated();
  }, [writeCoDesignerContext, currentProject?.id, state.beats]);

  // Pop-out's Refresh button: rebuild the digest from live state and tell
  // the pop-out to re-read it.
  useEffect(() => {
    const unsubscribe = coDesignerWindowManager.onContextRequest(() => {
      if (writeCoDesignerContext()) coDesignerWindowManager.notifyContextUpdated();
    });
    return unsubscribe;
  }, [writeCoDesignerContext]);

  // Dry-run preview: answer with the CURRENT values of the fields each
  // proposal touches, so the card can render old→new before Apply.
  useEffect(() => {
    const unsubscribe = coDesignerWindowManager.onPreviewRequest((requestId, proposals, snapshotProjectId) => {
      const stale = !!(snapshotProjectId && currentProject?.id && snapshotProjectId !== currentProject.id);
      const entries = proposals.map((p: any, index: number) => {
        if (stale) return { index, current: null, error: 'stale project snapshot' };
        try {
          switch (p.kind) {
            case 'editText': {
              const beat = state.beats.find(b => b.id === p.beatId);
              if (!beat) return { index, current: null, error: 'beat not found' };
              const params = typeof beat.getParameters === 'function' ? beat.getParameters() : {};
              const v = (params as any)[p.param];
              return { index, current: typeof v === 'string' ? v : v === undefined ? '' : JSON.stringify(v) };
            }
            case 'updateParams': {
              const beat = state.beats.find(b => b.id === p.beatId);
              if (!beat) return { index, current: null, error: 'beat not found' };
              const params = typeof beat.getParameters === 'function' ? beat.getParameters() : {};
              const subset: Record<string, unknown> = {};
              // Beat-level fields (the beat's look, border, speaker label) live on the beat.
              const onBeat = new Set(['look', 'textBoxBorder', 'showSpeaker']);
              for (const k of Object.keys(p.params || {})) subset[k] = onBeat.has(k) ? (beat as any)[k] : (params as any)[k];
              return { index, current: JSON.stringify(subset) };
            }
            case 'addNote': {
              const beat = state.beats.find(b => b.id === p.beatId);
              if (!beat) return { index, current: null, error: 'beat not found' };
              return { index, current: (beat as any).notes || '' };
            }
            case 'updateCharacter': {
              const c = characters.find(ch => ch.id === p.characterId || ch.name === p.characterId || (ch as any).displayName === p.characterId);
              if (!c) return { index, current: null, error: 'character not found' };
              const subset: Record<string, unknown> = {};
              for (const k of Object.keys(p.updates || {})) subset[k] = (c as any)[k];
              return { index, current: JSON.stringify(subset) };
            }
            case 'setChoiceEffects':
            case 'setChoiceConditions': {
              const beat = state.beats.find(b => b.id === p.beatId);
              if (!beat) return { index, current: null, error: 'beat not found' };
              const params = typeof beat.getParameters === 'function' ? beat.getParameters() : {};
              const site = findWiringSite(params as any, String(p.choiceId));
              if (!site) return { index, current: null, error: `option ${p.choiceId} not found` };
              const list = p.kind === 'setChoiceEffects' ? site.effects : site.conditions;
              const fmt = p.kind === 'setChoiceEffects' ? describeEffect : describeCondition;
              return { index, current: list.length ? list.map((x: any) => fmt(x)).join('; ') : '(none)' };
            }
            case 'editChoiceText': {
              const beat = state.beats.find(b => b.id === p.beatId);
              if (!beat) return { index, current: null, error: 'beat not found' };
              const params = typeof beat.getParameters === 'function' ? beat.getParameters() : {};
              const site = findWiringSite(params as any, String(p.choiceId));
              if (!site) return { index, current: null, error: `option ${p.choiceId} not found` };
              return { index, current: site.label };
            }
            case 'setLinkEffects': {
              const beat = state.beats.find(b => b.id === p.beatId);
              if (!beat) return { index, current: null, error: 'beat not found' };
              const links = (beat.connections || []) as any[];
              const link = p.targetId ? links.find(l => l.targetId === p.targetId) : links.length === 1 ? links[0] : null;
              if (!link) return { index, current: null };
              return { index, current: link.effects?.length ? link.effects.map((e: any) => describeEffect(e)).join('; ') : '(none)' };
            }
            case 'addChoice':
            case 'replaceBeat': {
              const beat = state.beats.find(b => b.id === p.beatId);
              return beat ? { index, current: null } : { index, current: null, error: 'beat not found' };
            }
            case 'setRequirements': {
              const beat = state.beats.find(b => b.id === p.beatId);
              if (!beat) return { index, current: null, error: 'beat not found' };
              const req = ((beat as any).requires || []) as any[];
              return {
                index,
                current: req.length
                  ? req.map(r => describeCondition(r.condition || {})).join((beat as any).requiresMode === 'any' ? ' or ' : ' and ')
                  : '(no gate)',
              };
            }
            default:
              return { index, current: null }; // addBeat — nothing to diff
          }
        } catch {
          return { index, current: null };
        }
      });
      coDesignerWindowManager.notifyProposalPreview({ requestId, entries });
    });
    return unsubscribe;
  }, [state.beats, characters, currentProject?.id]);

  // Pop-out's get_beat_content tool: answer with the beat's FULL current
  // content (parameters, notes, connections) so the model never has to
  // reason from a truncated digest entry.
  useEffect(() => {
    const unsubscribe = coDesignerWindowManager.onBeatContentRequest((requestId, beatId) => {
      const beat = state.beats.find(b => b.id === beatId);
      if (!beat) {
        coDesignerWindowManager.notifyBeatContent({
          requestId, beatId,
          error: 'beat not found in the open story (deleted or renamed?)',
        });
        return;
      }
      try {
        const params = typeof beat.getParameters === 'function' ? beat.getParameters() : {};
        const connections = typeof beat.getConnections === 'function'
          ? beat.getConnections().map((c: any) => ({ targetId: c.targetId, label: c.label }))
          : [];
        const content = JSON.stringify({
          id: beat.id,
          type: beat.type,
          name: beat.name,
          parameters: params,
          notes: (beat as any).notes || undefined,
          // Entry gate — a top-level beat field, not a parameter.
          requires: (beat as any).requires?.length ? (beat as any).requires : undefined,
          requiresMode: (beat as any).requires?.length ? (beat as any).requiresMode : undefined,
          connections,
          defaultTarget: beat.defaultTarget || undefined,
        }, null, 2);
        coDesignerWindowManager.notifyBeatContent({ requestId, beatId, content });
      } catch (err) {
        coDesignerWindowManager.notifyBeatContent({
          requestId, beatId,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    });
    return unsubscribe;
  }, [state.beats]);

  /**
   * Apply Co-Designer proposals against LIVE story state. Every change
   * routes through the existing undoable handlers (UpdateBeatCommand /
   * AddBeatCommand), so the author can undo each one; results go back to
   * the pop-out's chat log.
   */
  /**
   * Safety net for Co-Designer applies: once per project per day, snapshot
   * the last-saved project state as a library copy before the first batch
   * lands. Undo covers the live session; the copy covers everything undo
   * doesn't (reloads, autosave overwriting history). Skipped when the
   * project is under VCS — git/perforce history is strictly better.
   * Failures never block the apply (the copy is best-effort).
   */
  const backupBeforeCoDesignerApply = useCallback(async (): Promise<string | null> => {
    const projectId = currentProject?.id;
    if (!projectId) return null;
    if (vcsCtx && vcsCtx.type !== 'none') return null; // VCS covers this better
    const today = new Date().toISOString().slice(0, 10);
    const markerKey = `asaps_codesigner_backup_${projectId}`;
    try {
      if (localStorage.getItem(markerKey) === today) return null; // already backed up today
    } catch { /* ignore */ }
    try {
      const storage = getStorageManager();
      const res = await storage.getProject(projectId);
      if (!res.success || !res.data) return null;
      const src = res.data as any;
      const copy = {
        ...src,
        id: uuidv4(),
        name: `${src.name ?? 'Project'} (before Co-Designer ${today})`,
        createdAt: new Date(),
        modifiedAt: new Date(),
      };
      const save = await storage.createProject(copy);
      if (!save.success) return null;
      try { localStorage.setItem(markerKey, today); } catch { /* ignore */ }
      console.log('[App] Co-Designer backup created:', copy.name);
      return copy.name as string;
    } catch (err) {
      console.warn('[App] Co-Designer backup failed (apply continues):', err);
      return null;
    }
  }, [currentProject?.id, vcsCtx]);

  const handleCoDesignerApply = useCallback(async (
    proposals: import('./components/ai/codesigner/types').ChangeProposal[],
    _title?: string,
    snapshotProjectId?: string,
    declined?: import('./components/ai/codesigner/types').ChangeProposal[],
  ) => {
    // Stale-snapshot guard: the conversation may be grounded in a DIFFERENT
    // project than the one now open (beat ids collide across projects, so
    // per-beat validation alone cannot catch this). Refuse the whole batch.
    if (snapshotProjectId && currentProject?.id && snapshotProjectId !== currentProject.id) {
      coDesignerWindowManager.notifyApplyResult(
        proposals.map((_, index) => ({
          index,
          ok: false,
          detail: 'Snapshot is from a different project than the one open in the builder — press the refresh button (↻) and review the proposals again.',
        }))
      );
      return;
    }
    const backupName = await backupBeforeCoDesignerApply();
    // Character edits accumulate into a working copy and apply as ONE
    // undoable UpdateCharactersCommand (via handleCharactersChange) after
    // the batch — so Co-Designer character changes are undoable, consistent
    // with its beat edits. Applying per-proposal would fight React's async
    // state and lose earlier edits in the same batch.
    let workingChars = characters;
    let charsChanged = false;
    // Beats created by THIS batch are not in state.beats yet (React applies
    // the add later), so handleBeatUpdate would not find them and silently
    // drop their parameters. Edit those instances directly instead — their
    // AddBeatCommand already makes the whole creation one undo step.
    const createdInBatch = new Map<string, Beat>();
    const results = applyChangeProposals(proposals, {
      beats: state.beats as any,
      updateBeat: (beatId, updates) => {
        const fresh = createdInBatch.get(beatId);
        if (!fresh) {
          handleBeatUpdate(beatId, updates as any);
          return;
        }
        const { parameters, ...rest } = updates as Record<string, any>;
        if (parameters) {
          fresh.updateParameters({ ...fresh.getParameters(), ...parameters });
          fresh.adoptBaseParameters(parameters);
        }
        Object.assign(fresh, rest);
        actions.updateBeat(beatId, {} as Partial<Beat>);
      },
      addBeat: (beatType, position, name) => {
        const newBeat = actions.addBeat(beatType, position, { name });
        if (!newBeat) return null;
        createdInBatch.set(newBeat.id, newBeat);
        const cmd = new AddBeatCommand(newBeat, stableMutations.current);
        getCommandManager().pushWithoutExecute(cmd);
        return newBeat;
      },
      connectBeats: (sourceId, targetId, label) => actions.connectBeats(sourceId, targetId, label),
      defineVariable: (v) => {
        const base = globalSettingsRef.current ?? globalSettings;
        const next = mergeGeneratedVariables(base, [{ name: v.name, initialValue: v.defaultValue, description: v.description, ...(v.keepOnRestart ? { keepOnRestart: true } : {}), ...(v.keepOnRestore ? { keepOnRestore: true } : {}) }]);
        const before = (base as any).variables?.length ?? 0;
        if (!next || ((next as any).variables?.length ?? 0) === before) return false;
        globalSettingsRef.current = next;
        setGlobalSettings(next);
        return true;
      },
      defineRole: (role) => {
        const base = globalSettingsRef.current ?? globalSettings;
        const existing = Array.isArray((base as any).roles) ? (base as any).roles as any[] : [];
        const replaced = existing.some((r) => r?.id === role.id);
        const next = { ...base, roles: replaced ? existing.map((r) => (r?.id === role.id ? { ...r, ...role } : r)) : [...existing, role] } as any;
        globalSettingsRef.current = next;
        setGlobalSettings(next);
        return replaced ? 'updated' : 'added';
      },
      characters: characters as any,
      updateCharacter: (characterId, updates) => {
        workingChars = workingChars.map(c => (c.id === characterId ? { ...c, ...updates } as Character : c));
        charsChanged = true;
      },
    });
    if (charsChanged) {
      // One undo step for all character edits in this batch.
      handleCharactersChange(workingChars);
    }
    markChanged();
    if (backupName) {
      // Surface the backup in the pop-out's result log (the index isn't
      // displayed, so -1 renders as an ordinary line).
      results.unshift({ index: -1, ok: true, detail: `Backup copy saved to your library: "${backupName}"` });
    }
    {
      const applied = results.filter(r => r.index >= 0);
      const failed = applied.filter(r => !r.ok);
      console.log(
        `[App] Co-Designer applied: ${applied.length - failed.length} ok, ${failed.length} failed` +
          `${backupName ? ` — backup "${backupName}"` : ''}\n` +
          applied.map(r => `  ${r.ok ? '✓' : '✗'} #${r.index + 1} ${r.detail}`).join('\n'),
      );
    }
    recordAIEdits([
      ...coDesignerAppliedEntries(proposals, results.filter(r => r.index >= 0), _title),
      ...coDesignerDeclinedEntries(declined ?? [], _title),
    ]);
    coDesignerWindowManager.notifyApplyResult(results);
    // Keep the conversation's snapshot current with what was just applied.
    if (writeCoDesignerContext()) coDesignerWindowManager.notifyContextUpdated();
  }, [state.beats, characters, actions, handleBeatUpdate, handleCharactersChange, markChanged, currentProject?.id, writeCoDesignerContext, backupBeforeCoDesignerApply, recordAIEdits]);

  // Conversations the pop-outs persist: the Ideator session already attached
  // to this project is updated in place (later turns after the handoff);
  // Co-Designer sessions about the open project are mirrored.
  useEffect(() => ideatorWindowManager.onSessionSaved((session) => {
    if (!ideatorSessionsRef.current.some(s => s.id === session.id)) return;
    ideatorSessionsRef.current = upsertSession(ideatorSessionsRef.current, session);
    console.log('[App] Ideator session mirrored onto the project:', session.id, `${session.messages?.length ?? 0} turns`);
    markChanged();
  }), [markChanged]);
  useEffect(() => coDesignerWindowManager.onSessionSaved((session) => {
    if (session.projectId && currentProject?.id && session.projectId !== currentProject.id) return;
    coDesignerSessionsRef.current = upsertSession(coDesignerSessionsRef.current, session);
    console.log('[App] Co-Designer session mirrored onto the project:', session.id, `${session.messages?.length ?? 0} turns`);
    markChanged();
  }), [markChanged, currentProject?.id]);

  // A batch dismissed in the pop-out is a decision too — it goes in the ledger.
  useEffect(() => coDesignerWindowManager.onDismiss(
    (proposals, title) => recordAIEdits(coDesignerDeclinedEntries(proposals, title, 'Batch dismissed by the author')),
  ), [recordAIEdits]);

  useEffect(() => {
    const unsubscribe = coDesignerWindowManager.onApply(handleCoDesignerApply);
    return unsubscribe;
  }, [handleCoDesignerApply]);

  // Subscribe once so the Ideator pop-out's SUBMIT_REQUEST messages land
  // in handleIdeatorSubmit with its latest closure.
  useEffect(() => {
    const unsubscribe = ideatorWindowManager.onSubmit(handleIdeatorSubmit);
    return unsubscribe;
  }, [handleIdeatorSubmit]);

  /**
   * Handle AI-generated beat from natural language description
   */
  const handleBeatCreated = useCallback((beatData: any) => {
    console.log('[App] Beat created from NL:', beatData);

    // Create beat at center or specified position
    const position = beatData.position || { x: 400, y: 300 };
    const beat = actions.addBeat(beatData.type || 'infoText', position);

    // Apply AI-generated parameters
    if (beatData.parameters) {
      actions.updateBeat(beat.id, { ...beatData.parameters });
    }

    // Update name if provided
    if (beatData.label || beatData.name) {
      actions.updateBeat(beat.id, { name: beatData.label || beatData.name });
    }

    markChanged();
  }, [actions, markChanged]);

  /**
   * Handle opening debug panel. Opens the pop-out Debug window and seeds it
   * with the current serialized story. The window can then be dragged freely,
   * including onto a second display.
   */
  const handleOpenDebugPanel = useCallback(() => {
    const storyData = getSerializedStoryData() as unknown as import('./services/PreviewWindowManager').SerializedStoryData;
    debugWindowManager.open(storyData, { settings: globalSettings, characters, emotionPalette, traitModulations, assetIds: debugAssetIds, projectId: currentProject?.id });
    setShowDebugPanel(true); // kept for backwards-compatible state tracking
  }, [getSerializedStoryData, globalSettings, characters, emotionPalette, traitModulations, debugAssetIds, currentProject?.id]);
  openDebugPanelRef.current = handleOpenDebugPanel;

  /**
   * Handle closing debug panel (close the pop-out and clear any trace highlight).
   */
  const handleCloseDebugPanel = useCallback(() => {
    debugWindowManager.close();
    setShowDebugPanel(false);
    setHighlightedBeatIds([]);
  }, []);

  /**
   * Handle navigating to a beat from search results
   */
  const handleNavigateToBeat = useCallback((beatId: string) => {
    const beat = state.beats.find(b => b.id === beatId);
    if (beat) {
      setSelectedBeat(beat);
      setHighlightedBeatIds([beatId]);
    }
  }, [state.beats]);

  /**
   * Handle navigating to a character from search results
   */
  const handleNavigateToCharacter = useCallback((characterId: string) => {
    // Open character manager and potentially select the character
    setShowCharacterManager(true);
    // TODO: Add support for selecting a specific character in CharacterManager
  }, []);

  /**
   * Handle replacing text in a beat
   * Supports nested field paths like 'dialogTree.text', 'dialogTree.choices[0].text'
   */
  const handleReplaceInBeat = useCallback((beatId: string, field: string, oldValue: string, newValue: string) => {
    const beat = state.beats.find(b => b.id === beatId);
    if (!beat) return;

    // Get current parameters
    const params = beat.getParameters();

    // Parse the field path and update the nested value
    const setNestedValue = (obj: any, path: string, value: string) => {
      const parts = path.split(/\.|\[|\]/).filter(Boolean);
      let current = obj;

      for (let i = 0; i < parts.length - 1; i++) {
        const key = isNaN(Number(parts[i])) ? parts[i] : Number(parts[i]);
        if (current[key] === undefined) return false;
        current = current[key];
      }

      const lastKey = parts[parts.length - 1];
      const finalKey = isNaN(Number(lastKey)) ? lastKey : Number(lastKey);

      if (current[finalKey] !== oldValue) {
        console.warn('[App] Replace: value mismatch, expected:', oldValue, 'got:', current[finalKey]);
        return false;
      }

      current[finalKey] = newValue;
      return true;
    };

    // Handle special case for beat name
    if (field === 'name') {
      actions.updateBeat(beatId, { name: newValue } as Partial<Beat>);
      return;
    }

    // Top-level speaker (beat types that don't mirror it into parameters) —
    // the search finds it on the Beat itself, so replace writes there too.
    if (field === 'speaker' && params.speaker === undefined && (beat as any).speaker === oldValue) {
      actions.updateBeat(beatId, { speaker: newValue } as Partial<Beat>);
      return;
    }

    // Clone params and update the nested value
    const updatedParams = JSON.parse(JSON.stringify(params));
    if (setNestedValue(updatedParams, field, newValue)) {
      // CRITICAL: Call updateParameters() directly on the beat instance
      // Using actions.updateBeat() with { parameters: ... } would use Object.assign
      // which bypasses the beat's proper parameter handling
      beat.updateParameters(updatedParams);
      // Trigger a state update to force re-render (empty update just triggers React's change detection)
      actions.updateBeat(beatId, {} as Partial<Beat>);
    }
  }, [state.beats, actions]);

  /**
   * Handle highlighting a single beat
   */
  const handleHighlightBeat = useCallback((beatId: string) => {
    setHighlightedBeatIds([beatId]);
  }, []);

  /**
   * Handle highlighting a path (multiple beats)
   */
  const handleHighlightPath = useCallback((beatIds: string[]) => {
    setHighlightedBeatIds(beatIds);
  }, []);

  /**
   * Handle current project being deleted from the project library.
   * Reset the UI to an empty/untitled state.
   */
  const handleCurrentProjectDeleted = useCallback(() => {
    console.log('[App] Current project deleted - resetting to empty state');
    actions.clearStory();
    // Nothing of the deleted project stays on screen or gets saved into the
    // next scratch project: characters, assets, settings, AI records…
    forgetOpenProject();
    initializeStory();
    setIsUntitledProject(true);
  }, [actions, initializeStory, setIsUntitledProject, forgetOpenProject]);

  // Derive active TTS provider key: localStorage (canonical) → globalSettings → fallback
  const getActiveProviderKey = useCallback(() => {
    return getSavedTTSConfig()?.providerType || globalSettings?.tts?.providerType || 'web-speech';
  }, [globalSettings?.tts?.providerType]);

  // Migrate speakerVoices: flat format → provider-scoped, or re-key if stored under wrong provider
  useEffect(() => {
    const voices = globalSettings?.tts?.speakerVoices;
    if (!voices || Object.keys(voices).length === 0) return;
    const providerKey = getActiveProviderKey();

    // Case 1: old flat format (first value is a string instead of an object)
    const firstVal = Object.values(voices)[0];
    if (typeof firstVal === 'string') {
      console.log('[App] Migrating flat speakerVoices to provider-scoped format under', providerKey);
      setGlobalSettings(prev => ({
        ...prev,
        tts: {
          ...prev.tts,
          speakerVoices: { [providerKey]: voices as unknown as Record<string, string> },
        },
      }));
      markChanged();
      return;
    }

    // Case 2: provider-scoped but stored under wrong key (previous bug)
    // If there's exactly one key, it doesn't match active provider, and active provider has no entries
    const keys = Object.keys(voices);
    if (keys.length === 1 && keys[0] !== providerKey && !voices[providerKey]) {
      const oldKey = keys[0];
      console.log(`[App] Re-keying speakerVoices from '${oldKey}' to '${providerKey}'`);
      setGlobalSettings(prev => ({
        ...prev,
        tts: {
          ...prev.tts,
          speakerVoices: { [providerKey]: (prev.tts?.speakerVoices as any)?.[oldKey] || {} },
        },
      }));
      markChanged();
    }
  }, [globalSettings?.tts?.speakerVoices]); // eslint-disable-line react-hooks/exhaustive-deps

  // Player character name for display purposes (e.g., "Red" instead of "Interactor")
  const playerCharacterName = useMemo(() => {
    const pc = characters.find(c => c.role === 'player');
    return pc ? (pc.displayName || pc.name) : undefined;
  }, [characters]);

  // Extract speakers from story for TTS voice assignment in Header
  const storySpeakers = useMemo(() => {
    if (!state.beats || state.beats.length === 0) return [];
    const playerKey = playerCharacterName || 'Interactor';
    const beatSpeakers = extractSpeakers(state.beats, playerCharacterName);

    // Also include NPC characters from the character manager
    const charNames = characters
      .filter(c => c.role !== 'player')
      .map(c => c.displayName || c.name)
      .filter(name => name && name.trim() !== '');

    // Also include npcName from AI conversation/dialog beats
    for (const beat of state.beats) {
      const params = typeof beat.getParameters === 'function' ? beat.getParameters() : (beat as any).parameters;
      const npcName = params?.npcName;
      if (npcName && typeof npcName === 'string' && npcName.trim()) {
        if (!charNames.includes(npcName)) charNames.push(npcName);
      }
    }

    // Deduplicate: combine beat speakers + character names. A beat may name
    // a character by its internal name or id (an AI Conversation's partner
    // "karin" for the character shown as "Karin Lindqvist"): that is the
    // same speaker, listed once, under the name the story shows. It was
    // listed twice, each with a voice of its own to choose.
    const shownAs = new Map<string, string>();
    for (const c of characters) {
      const shown = c.displayName || c.name;
      if (!shown) continue;
      for (const key of [c.name, c.id]) if (key && key !== shown) shownAs.set(key, shown);
    }
    const allSpeakers = new Set([...beatSpeakers, ...charNames].map((s) => shownAs.get(s) ?? s));
    allSpeakers.delete(playerKey);
    return ['Narrator', playerKey, ...allSpeakers];
  }, [state.beats, playerCharacterName, characters]);
  storySpeakersRef.current = storySpeakers;

  // Populate character.translations from translation resources when translations are generated.
  // Also cleans up any invalid translations (e.g. from prior bug that matched counter displayNames).
  useEffect(() => {
    if (characters.length === 0) return;
    let updated = false;
    const newCharacters = characters.map((char, index) => {
      const translations: Record<string, { displayName: string }> = {};
      // Build translations from resources only (authoritative source)
      for (const resource of translationState.translations) {
        const langCode = resource.languageCode;
        const map = extractCharacterDisplayNameTranslations(resource);
        const translated = map.get(index);
        if (translated && translated !== char.displayName) {
          translations[langCode] = { displayName: translated };
        }
        // Preserve manually-entered translations that aren't in the resource
        else if (char.translations?.[langCode]?.displayName && !map.has(index)) {
          translations[langCode] = char.translations[langCode];
        }
      }
      // For languages not in any resource, keep existing manual translations
      if (char.translations) {
        const resourceLangs = new Set(translationState.translations.map(r => r.languageCode));
        for (const [lang, val] of Object.entries(char.translations)) {
          if (!resourceLangs.has(lang) && val.displayName) {
            translations[lang] = val;
          }
        }
      }
      const newTranslations = Object.keys(translations).length > 0 ? translations : undefined;
      if (JSON.stringify(newTranslations) !== JSON.stringify(char.translations)) {
        updated = true;
        return { ...char, translations: newTranslations };
      }
      return char;
    });
    if (updated) {
      setCharacters(newCharacters);
      markChanged();
    }
  }, [translationState.translations]); // eslint-disable-line react-hooks/exhaustive-deps

  // Handle speaker voice change from Header TTS menu
  const handleSpeakerVoiceChange = useCallback((speaker: string, voiceId: string) => {
    const providerKey = getActiveProviderKey();
    setGlobalSettings(prev => {
      const allVoices = prev.tts?.speakerVoices || {};
      return {
        ...prev,
        tts: {
          ...prev.tts,
          speakerVoices: {
            ...allVoices,
            [providerKey]: {
              ...(allVoices[providerKey] || {}),
              [speaker]: voiceId,
            },
          },
        },
      };
    });
    // Apply immediately to TTS service
    try {
      if (voiceId) {
        getTTSService().setSpeakerVoice(speaker, { voiceId });
      } else {
        getTTSService().setSpeakerVoice(speaker, {});
      }
    } catch (e) {
      console.warn('[App] Failed to set speaker voice:', e);
    }
    markChanged();
  }, [markChanged]);

  return (
    <StoryStartContext.Provider value={storyStart}>
    <RolesProvider roles={(globalSettings as any)?.roles} previewCasting={rolePreviewCasting} onPreviewCastingChange={setRolePreviewCasting}>
    <SnapshotNamesContext.Provider value={readSnapshotUse}>
    <ProjectAssetsProvider assets={assets} onAssetAdd={handleAssetAdd}>
    <div className="flex flex-col h-screen bg-gray-50">
      <Header
        title={state.title}
        onTitleChange={actions.setTitle}
        projectName={currentProject?.name}
        onExport={handleExport}
        onImport={handleImport}
        onExportZip={handleExportZip}
        onExportTemplate={handleExportTemplate}
        onExportAsmlWithAssets={handleExportAsmlWithAssets}
        onImportZip={handleImportZip}
        onMergeStory={() => setShowMergeDialog(true)}
        onUpdateFromCopy={projectFormat === 'directory' ? () => setShowUpdateFromCopy(true) : undefined}
        onImportZipFile={handleImportZipFile}
        onImportTwine={handleImportTwine}
        onPreview={handleTogglePreviewWindow}
        previewWindowOpen={previewWindowOpen}
        onCharacters={handleOpenCharacterManager}
        onStoryData={() => setShowStoryData(true)}
        onAssets={handleOpenAssetManager}
        onSettings={handleOpenSettings}
        onDebug={handleOpenDebugPanel}
        onSearch={() => setFindChange(prev => (prev === 'find' ? null : 'find'))}
        searchPanelOpen={findChange === 'find'}
        onSave={handleSave}
        onInterceptNewProject={() => handleShowSaveDialog('newProject')}
        onInterceptProjectLibrary={() => handleShowSaveDialog('projectLibrary')}
        resumeAction={resumeHeaderAction}
        onStoryGenerated={handleStoryGenerated}
        onBeatCreated={handleBeatCreated}
        onIdeator={handleOpenIdeator}
        onCoDesigner={handleOpenCoDesigner}
        aiEdits={aiEditsRef.current}
        onSelectBeatById={(beatId) => { const b = state.beats.find(x => x.id === beatId); if (b) handleBeatSelect(b); }}
        onSaveProject={handleSaveProject}
        onRenameProject={handleRenameProject}
        isUntitledProject={isUntitledProject}
        hasUnsavedChanges={hasUnsavedChanges}
        currentProjectId={currentProject?.id}
        onMergeDialogTrees={() => setShowMergeDialogTrees(true)}
        onRecentlyDeletedBeats={currentProject?.id ? () => setShowDeletedBeats(true) : undefined}
        onHelperCommands={() => setFindChange('change')}
        onExportHtml={() => setShowHtmlExportDialog(true)}
        vcsPanelOpen={vcsPanelOpen}
        onToggleVCSPanel={() => setVcsPanelOpen(prev => !prev)}
        onInitRepo={() => setShowGitInitDialog(true)}
        onAISettingsChanged={(aiSettings) => {
          setGlobalSettings(prev => ({ ...prev, ai: aiSettings }));
        }}
        onCurrentProjectDeleted={handleCurrentProjectDeleted}
        triggerNewProject={triggerNewProject}
        speakers={storySpeakers}
        playerCharacterName={playerCharacterName}
        speakerGenders={speakerGenders(characters, storySpeakers)}
        sameSpeaker={speakerNameGroups(characters)}
        speakerVoices={globalSettings?.tts?.speakerVoices?.[getActiveProviderKey()] ?? {}}
        onSpeakerVoiceChange={handleSpeakerVoiceChange}
        onTTSProviderChanged={(provider, model, baseUrl) => {
          setGlobalSettings(prev => ({
            ...prev,
            tts: {
              ...prev.tts,
              provider: provider as any,
              providerType: provider as any,
              model,
              baseUrl,
            },
          }));
          markChanged();
        }}
        layoutMode={resolveLayoutMode(globalSettings, state.beats)}
        onOpenLayoutSettings={handleOpenSettings}
      />

      {/* Import validation, said out loud rather than logged. Sits under the
          header so it is the first thing seen after a generated story lands. */}
      {importIssues && importIssuesVisible(importIssues.beatIds, state.beats) && (() => {
        // Rows whose target exists again (undo, manual fix) drop out — same
        // self-healing rule as the graph's ⚠ marks.
        const existing = new Set(state.beats.map(b => b.id));
        const liveBroken = importIssues.brokenTargets.filter(b => !existing.has(b.target));
        if (!liveBroken.length && !importIssues.otherErrors.length && !(importIssues.proposals?.length) && !(importIssues.findings?.length)) return null;
        return (
        <ImportIssuesBanner
          brokenTargets={liveBroken}
          otherErrors={importIssues.otherErrors}
          context={importIssues.context ?? 'import'}
          proposals={importIssues.proposals ?? []}
          findings={importIssues.findings ?? []}
          onAskAI={aiOn ? handleAskAI : undefined}
          aiFix={aiOn ? aiFix : null}
          onAcceptAIFix={handleAcceptAIFix}
          onRejectAIFix={handleRejectAIFix}
          onCancelAIFix={handleCancelAIFix}
          onApplyProposal={handleApplyProposal}
          onSkipProposal={handleSkipProposal}
          onApplyAllSafe={handleApplyAllSafe}
          onDismiss={handleDismissImportIssues}
          onSelectBeat={(beatId) => {
            const beat = state.beats.find(b => b.id === beatId);
            if (beat) handleBeatSelect(beat);
          }}
        />
        );
      })()}

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
          beats={state.beats}
          clusters={state.clusters || []}
          selectedBeat={selectedBeat}
          selectedCluster={selectedCluster}
          onBeatSelect={handleBeatSelect}
          onClusterSelect={handleClusterSelect}
          onAddBeat={(type) => actions.addBeat(type)}
          onAddCluster={() => {
            // Use custom modal instead of prompt() for Electron compatibility
            setClusterNameDefault(`Cluster ${(state.clusters?.length || 0) + 1}`);
            setShowClusterNameModal(true);
          }}
          onMoveBeatToCluster={(beatId, clusterId) => {
            actions.moveBeatToCluster(beatId, clusterId);
            markChanged();
          }}
          onRemoveBeatFromCluster={ejectBeat}
          onToggleCluster={actions.expandCollapseCluster}
          onRenameCluster={(clusterId, name) => {
            actions.renameCluster(clusterId, name);
            markChanged();
          }}
        />

        <div className="flex flex-1 overflow-hidden relative">
          {!welcomeSeen && isUntitledProject && isDefaultEmptyProject() && (
            <WelcomeCard
              onDismiss={() => setWelcomeSeen(true)}
              onBrowseStarts={() => {
                setWelcomeSeen(true);
                setResumeHeaderAction(prev => ({ action: 'newProject', seq: (prev?.seq ?? 0) + 1 }));
              }}
            />
          )}
          <WorkspaceView
            key={currentProject?.id || 'untitled'}
            projectId={currentProject?.id}
            uiStateReady={!currentProject || uiRestoredFor === currentProject.id}
            beats={state.beats}
            connections={state.connections}
            clusters={state.clusters || []}
            containerBeatPositions={state.containerBeatPositions || []}
            selectedBeat={selectedBeat}
            refreshKey={beatRefreshKey}
            selectedCluster={selectedCluster}
            onBeatSelect={handleBeatSelect}
            onBeatUpdate={handleBeatUpdate}
            onBeatsUpdate={handleBeatsUpdate}
            storyTitle={state.title}
            onClusterSelect={handleClusterSelect}
            onBeatMove={handleBeatMove}
            onBeatAdd={handleBeatAdd}
            onClusterExpandCollapse={actions.expandCollapseCluster}
            onClusterMove={(clusterId: string, x: number, y: number) => {
              if (actions.moveCluster) {
                actions.moveCluster(clusterId, { x, y });
              }
            }}
            onBeatInContainerMove={(beatId: string, clusterId: string, x: number, y: number) => {
              if (!actions.moveBeatInContainer) return;
              // Undoable (cluster-unification follow-up). Old position =
              // stored, else the default grid slot the beat rendered on.
              const oldPos = containerSlotFor(beatId, clusterId, state.beats, state.containerBeatPositions ?? []);
              if (oldPos.x === x && oldPos.y === y) return; // no-op move
              const cmd = new MoveBeatInContainerCommand(beatId, clusterId, oldPos, { x, y }, stableMutations.current);
              getCommandManager().execute(cmd);
              markChanged();
            }}
            onDropBeatToCluster={(beatId: string, clusterId: string) => {
              if (actions.moveBeatToCluster) {
                actions.moveBeatToCluster(beatId, clusterId);
                markChanged();
              }
            }}
            onRemoveBeatFromCluster={ejectBeat}
            onBeatReparent={handleBeatReparent}
            paletteCollapsed={paletteCollapsed}
            onTogglePalette={() => setPaletteCollapsed(!paletteCollapsed)}
            assets={assets}
            onAssetSelect={handleAssetSelect}
            onAssetAdd={handleAssetAdd}
            onAssetRemove={handleAssetRemove}
            onAssetUpdate={handleAssetUpdate}
            onOpenCharacterManager={handleOpenCharacterManager}
            projectSettings={projectSettings}
            globalSettings={globalSettings}
            highlightedBeatIds={highlightedBeatIds}
            pwVisitedBeatIds={pwVisitedBeatIds}
            pwCurrentBeatId={pwCurrentBeatId}
            brokenTargetsByBeatId={brokenTargetsByBeatId}
            onAutoLayout={handleAutoLayout}
            onAutoLayoutCluster={(clusterId: string) => {
              // Auto-layout beats within a cluster using a simple grid
              const cluster = state.clusters?.find(c => c.id === clusterId);
              if (!cluster) return;

              const clusterBeats = state.beats.filter(b => b.cluster === clusterId);
              if (clusterBeats.length === 0) return;

              const nodeWidth = 160;
              const nodeHeight = 80;
              const padding = 20;
              const gap = 40;
              const maxWidth = (cluster.containerBounds?.width || 500) - padding * 2;

              // Calculate grid layout
              const beatsPerRow = Math.max(1, Math.floor((maxWidth + gap) / (nodeWidth + gap)));

              // One undoable batch: every move + the frame growth. Before
              // this, the grid button silently rearranged a whole cluster
              // with no way back.
              const commands: (MoveBeatInContainerCommand | ResizeClusterCommand)[] = [];
              let maxRight = 0;
              let maxBottom = 0;
              clusterBeats.forEach((beat, index) => {
                const row = Math.floor(index / beatsPerRow);
                const col = index % beatsPerRow;
                const x = padding + col * (nodeWidth + gap);
                const y = padding + row * (nodeHeight + gap);
                maxRight = Math.max(maxRight, x + nodeWidth);
                maxBottom = Math.max(maxBottom, y + nodeHeight);

                const stored = state.containerBeatPositions?.find(
                  p => p.beatId === beat.id && p.clusterId === clusterId
                );
                const oldPos = stored
                  ? { x: stored.position.x, y: stored.position.y }
                  : { x: 20 + (index % 2) * 200, y: 20 + Math.floor(index / 2) * 110 };
                if (oldPos.x !== x || oldPos.y !== y) {
                  commands.push(new MoveBeatInContainerCommand(beat.id, clusterId, oldPos, { x, y }, stableMutations.current));
                }
              });

              // Grow the container to fit the grid just laid out (40px
              // header + bottom padding); never shrink below the author's
              // width so the grid columns stay stable.
              const oldBounds = {
                width: cluster.containerBounds?.width || 0,
                height: cluster.containerBounds?.height || 0,
              };
              const newBounds = {
                width: Math.max(oldBounds.width, maxRight + padding),
                height: Math.max(oldBounds.height, 40 + maxBottom + padding),
              };
              if (newBounds.width !== oldBounds.width || newBounds.height !== oldBounds.height) {
                commands.push(new ResizeClusterCommand(clusterId, oldBounds, newBounds, stableMutations.current));
              }

              if (commands.length > 0) {
                getCommandManager().execute(
                  new BatchCommand(commands, `Arrange cluster "${cluster.name}"`)
                );
                markChanged();
              }
              console.log(`[App] Auto-arranged ${clusterBeats.length} beats in cluster ${cluster.name}`);
            }}
            // The "+ Beat" affordance lives in the sidebar palette — letting
            // a cluster-header button only spawn one fixed beat type made
            // little sense. The button is removed; this prop stays as an
            // unused no-op for cluster nodes still wiring it.
            onAddToContainer={() => {}}
            onRemoveCluster={(clusterId: string) => {
              if (actions.removeCluster) {
                actions.removeCluster(clusterId);
                markChanged();
              }
            }}
            onClusterResizeCommit={(clusterId: string, from: { width: number; height: number }, to: { width: number; height: number }) => {
              // Live sizes went through onClusterResize; this is the ONE undo
              // entry for the whole gesture.
              getCommandManager().execute(new ResizeClusterCommand(clusterId, from, to, stableMutations.current));
              markChanged();
            }}
            onClusterResize={(clusterId: string, width: number, height: number) => {
              if (actions.resizeCluster) {
                actions.resizeCluster(clusterId, width, height);
                markChanged();
              }
            }}
            onSetClusterMap={(clusterId: string, assetId: string | null, scale?: number, opacity?: number, fit?: 'natural' | 'cover' | 'contain') => {
              if (actions.setClusterMap) {
                actions.setClusterMap(clusterId, assetId, scale, opacity, fit);
                markChanged();
              }
            }}
            onSetClusterSound={(clusterId: string, soundAssetId: string | null, volume?: number) => {
              if (actions.setClusterSound) {
                actions.setClusterSound(clusterId, soundAssetId, volume);
                markChanged();
              }
            }}
            onSetClusterSharedVisuals={(clusterId: string, sharedVisuals: any) => {
              if (actions.setClusterSharedVisuals) {
                actions.setClusterSharedVisuals(clusterId, sharedVisuals);
                markChanged();
              }
            }}
            onUpdateVenueBeacons={(beacons) => {
              applyGlobalSettingsChange({
                ...globalSettings,
                location: {
                  ...((globalSettings as any).location || {}),
                  venue: {
                    ...((globalSettings as any).location?.venue || {}),
                    beacons,
                  },
                },
              } as any);
            }}
            characters={characters}
            themeAssets={themeAssets}
            onBeatDuplicate={handleBeatDuplicate}
            onBeatDelete={handleBeatDelete}
            describeDeleteImpact={describeDeleteImpact}
            onBeatsDuplicate={handleBeatsDuplicate}
            onBeatsDelete={handleBeatsDelete}
            onBeatCopy={handleBeatCopy}
            onBeatPaste={handleBeatPaste}
            hasBeatClipboard={beatClipboard !== null}
            onViewBeatDiff={handleViewBeatDiff}
            onViewBeatHistory={handleViewBeatHistory}
            onRevertBeat={handleRevertBeat}
            onLinkOutput={handleBeatUpdate}
          />

          {selectedBeat && (
            <Inspector
              storyTitle={state.title}
              beat={selectedBeat}
              onUpdate={handleBeatUpdate}
              onChangeType={handleChangeBeatType}
              onDelete={handleBeatDelete}
              describeDeleteImpact={describeDeleteImpact}
              allBeats={state.beats}
              onSelectBeat={(id) => { const b = state.beats.find(x => x.id === id); if (b) handleBeatSelect(b); }}
              onConnect={actions.connectBeats}
              onDisconnect={actions.disconnectBeats}
              onBeatAdd={actions.addBeat}
              onImportDialogTree={handleImportDialogTree}
              assets={assets}
              onAssetSelect={handleAssetSelect}
              onOpenAssetManager={handleOpenAssetManager}
              onAssetAdd={handleAssetAdd}
              onAssetRemove={handleAssetRemove}
              onAssetUpdate={handleAssetUpdate}
              onOpenCharacterManager={handleOpenCharacterManager}
              onDevelopCharacter={aiOn ? setDevelopCharSession : undefined}
              characters={characters}
              emotionPalette={emotionPalette}
              globalSettings={globalSettings}
            />
          )}
        </div>
      </div>

      {/* VCS Panel (bottom panel for directory projects under version control) */}
      <VCSPanel
        isOpen={vcsPanelOpen}
        onToggle={() => setVcsPanelOpen(prev => !prev)}
        onViewDiff={(filePath) => setDiffViewerFile(filePath)}
      />


      {/* Character Manager Modal */}
      {showCharacterManager && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white rounded-lg w-full max-w-6xl h-5/6 m-4 flex flex-col">
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-xl font-semibold">
                {characterSelectionCallbackRef.current ? 'Select Character' : 'Character Manager'}
              </h2>
              <button
                onClick={handleCloseCharacterManager}
                className="p-2 hover:bg-gray-100 rounded"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-hidden p-4">
              <CharacterManager
                characters={characters}
                onCharactersChange={handleCharactersChange}
                assets={assets}
                onAssetAdd={handleAssetAdd}
                selectionMode={characterSelectionCallbackRef.current !== null}
                onCharacterSelect={(character) => {
                  if (typeof characterSelectionCallbackRef.current === 'function') {
                    characterSelectionCallbackRef.current(character);
                    handleCloseCharacterManager();
                  }
                }}
                onCharacterCreated={handleCharacterCreated}
                emotionPalette={emotionPalette}
                onEmotionPaletteChange={setEmotionPalette}
                onGenerateWithAI={aiOn ? () => setDevelopCharSession({ seed: {}, askFirst: true }) : undefined}
                hudOverlays={(globalSettings as any).hudOverlays}
                bubbleLines={(globalSettings as any).speakerDisplay?.lineStyle === 'bubble'}
                items={globalSettings.items || []}
                onItemsChange={handleProjectItemsChange}
                roles={globalSettings.roles || []}
                onRolesChange={handleProjectRolesChange}
              />
            </div>
          </div>
        </div>
      )}

      {/* Story Data: variables and counters, and where each is used */}
      {showStoryData && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white rounded-lg w-full max-w-4xl h-5/6 m-4 flex flex-col">
            <div className="flex items-center justify-between p-4 border-b">
              <div>
                <h2 className="text-xl font-semibold">Story Data</h2>
                <p className="text-xs text-gray-500">What the story remembers, and the beats that set and test it.</p>
              </div>
              <button onClick={() => setShowStoryData(false)} className="p-2 hover:bg-gray-100 rounded" aria-label="Close">
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-hidden">
              <StoryDataWindow
                variables={globalSettings.variables || []}
                onVariablesChange={handleProjectVariablesChange}
                storyCounters={globalSettings.counters || []}
                onStoryCountersChange={handleStoryCountersChange}
                beats={state.beats}
                characters={characters as any}
                roles={globalSettings.roles || []}
                onGoToBeat={(beatId) => { setShowStoryData(false); handleNavigateToBeat(beatId); }}
                onOpenCharacters={() => { setShowStoryData(false); handleOpenCharacterManager(); }}
              />
            </div>
          </div>
        </div>
      )}

      {/* AI "Develop character" helper — shared by the Character Manager and
          the beat inspector's npc-character control. */}
      <CharacterDevelopmentDialog
        session={developCharSession}
        onClose={() => setDevelopCharSession(null)}
        characters={characters}
        onCharactersChange={handleCharactersChange}
      />

      {/* Asset Manager Modal */}
      {showAssetManager && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white rounded-lg w-full max-w-6xl h-5/6 m-4 flex flex-col">
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-xl font-semibold">Asset Manager</h2>
              <button
                onClick={handleCloseAssetManager}
                className="p-2 hover:bg-gray-100 rounded"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-hidden p-4">
              <AssetManager
                assets={assets}
                onAssetAdd={handleAssetAdd}
                onAssetRemove={handleAssetRemove}
                onAssetUpdate={handleAssetUpdate}
                assetUses={collectAssetUses(state.beats)}
                onReplaceEverywhere={handleReplaceAssetEverywhere}
              />
            </div>
          </div>
        </div>
      )}

      {/* Import ASML Dialog */}
      {showImportAsmlDialog && importAsmlManifest && (
        <ImportAsmlDialog
          isOpen={showImportAsmlDialog}
          xmlContent={importAsmlContent}
          manifest={importAsmlManifest}
          onImport={handleImportAsmlComplete}
          onCancel={handleImportAsmlCancel}
        />
      )}

      {/* Import Twine Dialog */}
      <ImportTwineDialog
        isOpen={showImportTwineDialog}
        onImport={handleImportTwineComplete}
        onCancel={handleImportTwineCancel}
      />

      <MergeStoryDialog
        isOpen={showMergeDialog}
        onClose={() => setShowMergeDialog(false)}
        existingCharacters={characters}
        existingBeatIds={state.beats.map(b => b.id)}
        onMerge={handleMergeStory}
      />

      <UpdateFromCopyDialog isOpen={showUpdateFromCopy} onClose={() => setShowUpdateFromCopy(false)} />

      <RecentlyDeletedBeatsDialog
        isOpen={showDeletedBeats}
        projectId={currentProject?.id ?? null}
        existingBeatIds={state.beats.map(b => b.id)}
        onClose={() => setShowDeletedBeats(false)}
        onRestore={handleRestoreDeletedBeats}
      />

      {/* Settings Modal */}
      {showSettings && (
        <GlobalSettingsInspector
          settings={globalSettings}
          onUpdate={(edited) => applyEditedSettings(edited)}
          onClose={handleCloseSettings}
          assets={assets}
          themeId={currentThemeId}
          onThemeChange={(themeId) => {
            setCurrentThemeId(themeId);
            // "No theme" (Custom, or the theme was deleted): the effect that
            // saves the theme id skips undefined — it is also the value while
            // a project loads — so this choice is saved here.
            if (themeId === undefined && currentProject?.themeId) updateMetadata({ themeId: undefined });
          }}
          onRemoveThemeCopies={async (removed) => {
            for (const asset of removed) await handleAssetRemove(asset.id);
            const now = globalSettingsRef.current;
            if (!now) return;
            const cleaned = settingsWithoutAssets(now, removed, normalizeGlobalSettings(undefined).fonts);
            if (cleaned !== now) applyGlobalSettingsChange(cleaned);
          }}
          onRevertTheme={(themeId, themeGraphics) => {
            currentThemeIdRef.current = themeId;
            setCurrentThemeId(themeId);
            if (themeId === undefined && currentProject?.themeId) updateMetadata({ themeId: undefined });
            const now = globalSettingsRef.current;
            if (!now || now.themeGraphics === themeGraphics) return;
            const { themeGraphics: _picked, ...rest } = now;
            applyGlobalSettingsChange((themeGraphics ? { ...rest, themeGraphics } : rest) as GlobalSettings);
          }}
          beats={state.beats.map(b => ({ id: b.id, name: b.name, type: b.type }))}
          assetsPath={currentProject?.assetsPath}
          onAssetsPathChange={(path) => {
            updateMetadata({ assetsPath: path });
            markChanged();
          }}
          directoryPath={(currentProject as any)?.directoryPath}
          characters={characters}
          resolvedLayoutMode={resolveLayoutMode(globalSettings, state.beats)}
          onRequestLayoutModeChange={(target) => handleRequestLayoutModeChange(target)}
        />
      )}

      {/* Missing Assets Dialog */}
      {missingAssetsInfo && (
        <MissingAssetsDialog
          isOpen={true}
          missing={missingAssetsInfo.missing}
          assetsPath={missingAssetsInfo.path}
          onClose={() => setMissingAssetsInfo(null)}
          onRepaired={() => setMissingAssetsInfo(null)}
        />
      )}

      {/* Debug Tools now render in a separate pop-out window (see DebugWindow.tsx).
          Nothing to render inline. The open/close button still lives in the header. */}

      {/* Find & Change — one bulk-edit surface (B10) */}
      <FindChangePanel
        isOpen={findChange !== null}
        tab={findChange ?? 'find'}
        onTabChange={(tab) => setFindChange(tab)}
        onClose={() => setFindChange(null)}
        findContent={
          <SearchPanel
            embedded
            isOpen={findChange === 'find'}
            onClose={() => setFindChange(null)}
            beats={state.beats}
            characters={characters}
            assets={assets}
            metadata={{ title: state.title, author: state.author }}
            onNavigateToBeat={handleNavigateToBeat}
            onNavigateToCharacter={handleNavigateToCharacter}
            onReplaceInBeat={handleReplaceInBeat}
          />
        }
        changeContent={
          <HelperCommandInput
            embedded
            isOpen={findChange === 'change'}
            onClose={() => setFindChange(null)}
            beats={state.beats}
            clusters={state.clusters}
            containerBeatPositions={state.containerBeatPositions}
            assets={assets.map(a => ({ id: a.id, name: a.name, type: a.type }))}
            characterNames={characters.map(c => c.name)}
            onUpdateBeat={actions.updateBeat}
            onDeleteBeat={(beatId: string) => { noteDeletion([beatId], 'Change with AI'); actions.deleteBeat(beatId); }}
            onChangesApplied={handleTransformationChangesApplied}
          />
        }
      />

      {/* Save Project Dialog */}
      <SaveProjectDialog
        isOpen={showSaveProjectDialog}
        onClose={handleCloseSaveProjectDialog}
        onSave={handleSaveProjectConfirmed}
        currentName={state.title}
      />

      {/* Keyboard shortcuts overview — bound to ? */}
      <KeyboardShortcutsModal
        isOpen={showShortcutsModal}
        onClose={() => setShowShortcutsModal(false)}
      />

      {/* Save Unsaved Work Dialog */}
      <SaveUnsavedWorkDialog
        isOpen={showSaveDialog}
        onClose={handleCancelSaveDialog}
        onSave={handleSaveUnsavedWork}
        onDiscard={handleDiscardUnsavedWork}
        action={pendingAction === 'newProject' ? 'creating a new project' : 'opening the project library'}
      />

      {/* Cluster Name Modal (replaces prompt() for Electron compatibility) */}
      <InputModal
        isOpen={showClusterNameModal}
        title="New Cluster"
        label="Cluster Name"
        defaultValue={clusterNameDefault}
        placeholder="Enter cluster name..."
        onConfirm={handleClusterNameConfirm}
        onCancel={() => setShowClusterNameModal(false)}
        submitText="Create"
      />

      {/* Import Conflict Modal (replaces prompt() for Electron compatibility) */}
      <InputModal
        isOpen={showImportConflictModal}
        title="Import Conflict"
        label={importConflictLabel}
        defaultValue={importConflictDefault}
        placeholder="Enter new name or OVERWRITE..."
        onConfirm={handleImportConflictConfirm}
        onCancel={handleImportConflictCancel}
        submitText="Import"
      />

      {/* AI Debug Modal */}
      <AIDebugModal
        isOpen={showAIDebugModal}
        onClose={closeAIDebugModal}
        result={aiDebugResult}
      />

      {/* Merge DialogTrees Modal */}
      <MergeDialogTreesModal
        isOpen={showMergeDialogTrees}
        onClose={() => setShowMergeDialogTrees(false)}
        beats={state.beats}
        onMerge={actions.mergeDialogTrees}
        onBeatSelect={handleBeatSelect}
      />

      {/* HTML Export Dialog */}
      {currentProject && (
        <HtmlExportDialog
          isOpen={showHtmlExportDialog}
          onClose={() => setShowHtmlExportDialog(false)}
          projectId={currentProject.id}
          projectName={currentProject.name}
          availableBeats={state.beats.map((b: any) => ({ id: b.id, name: b.name, type: b.type }))}
          storyStartBeatId={globalSettings?.debug?.firstbeat || undefined}
          exportSpeech={resolveExportSpeech(globalSettings)}
          speakers={storySpeakers}
          characters={characters}
          mediaBytes={assets.reduce((sum, a: any) => sum + (typeof a.size === 'number' ? a.size : 0), 0)}
          onExportSpeechChange={(enabled) => {
            const base = globalSettingsRef.current ?? globalSettings;
            if (!base) return;
            void getCommandManager().execute(new UpdateGlobalSettingsCommand(
              base,
              { ...base, tts: { ...(base.tts || {}), exportSpeech: enabled } } as GlobalSettings,
              globalSettingsMutationsRef.current,
              enabled ? 'Exported player reads text aloud' : 'Exported player stays silent',
            ));
          }}
        />
      )}

      {/* Git Init Dialog */}
      {showGitInitDialog && vcsCtx && (
        <GitInitDialog
          onInit={async (remoteUrl) => {
            await vcsCtx.initRepo(remoteUrl);
          }}
          onClose={() => setShowGitInitDialog(false)}
        />
      )}

      {/* Clone Repository Dialog */}
      {showCloneRepoDialog && (
        <CloneRepoDialog
          onCloned={async (clonedPath) => {
            console.log('[App] Repository cloned to:', clonedPath);
            try {
              // A fresh clone cannot have merge conflicts, so skip the expensive
              // git grep scan that checks every file's content (causes crashes on
              // slow filesystems like Parallels shared folders).
              console.log('[App] Opening cloned project as directory...');
              // Save the project being left first (a paused auto-save can't).
              if (!(await flushPendingSave())) console.warn('[App] Could not save the current project before opening the clone');
              pauseAutoSave();
              resumeAutoSaveAfterLoadRef.current = true;
              // Do NOT clear loadedProjectIdRef — see Open Project Folder handler
              // for rationale (switching-branch panel/asset cleanup).
              const success = await openDirectoryProject(clonedPath);
              if (success) {
                console.log('[App] Cloned project opened successfully');
              } else {
                resumeAutoSaveAfterLoadRef.current = false;
                resumeAutoSave();
                console.warn('[App] Not a valid ASAPS directory project:', clonedPath);
                notify.warning('Repository cloned, but it does not look like an ASAPS project folder.', { detail: clonedPath, sticky: true });
              }
              // VCS will be auto-initialized by the projectFormat/projectPath effect
              console.log('[App] Post-clone setup complete (VCS auto-init will follow)');
            } catch (error) {
              resumeAutoSaveAfterLoadRef.current = false;
              resumeAutoSave();
              console.error('[App] Failed to open cloned project:', error);
              notify.error('The repository was cloned but could not be opened.', { detail: errorMessage(error) });
            }
          }}
          onClose={() => setShowCloneRepoDialog(false)}
        />
      )}

      {/* New Project on GitHub Dialog */}
      {showNewGitHubProjectDialog && (
        <NewGitHubProjectDialog
          onClose={() => setShowNewGitHubProjectDialog(false)}
          onCreated={async (projectPath, _remoteUrl) => {
            setShowNewGitHubProjectDialog(false);
            // Open the freshly-created directory project. VCS auto-init effect
            // will pick up the origin URL from `git remote get-url origin`.
            try {
              // Save the project being left first (a paused auto-save can't).
              if (!(await flushPendingSave())) console.warn('[App] Could not save the current project before opening the new GitHub project');
              pauseAutoSave();
              resumeAutoSaveAfterLoadRef.current = true;
              await openDirectoryProject(projectPath);
            } catch (error) {
              resumeAutoSaveAfterLoadRef.current = false;
              resumeAutoSave();
              console.error('[App] Failed to open newly-created GitHub project:', error);
              notify.error('The GitHub project was created but could not be opened.', { detail: errorMessage(error) });
            }
          }}
        />
      )}

      {/* Bulk re-link dialog — fires after defining a Character via the
          CharacterRefField "Define as Character" flow when free-text refs exist. */}
      {bulkRelink && (
        <BulkRelinkDialog
          character={bulkRelink.character}
          matches={bulkRelink.matches}
          renamedFrom={bulkRelink.renamedFrom}
          onConfirm={handleBulkRelinkConfirm}
          onSkip={() => setBulkRelink(null)}
        />
      )}

      {/* VCS Diff Viewer Modal */}
      <DiffViewer
        filePath={diffViewerFile || ''}
        isOpen={!!diffViewerFile}
        onClose={() => setDiffViewerFile(null)}
      />

      {/* VCS Toast Notifications */}
      <VCSToast />
    </div>
    </ProjectAssetsProvider>
    </SnapshotNamesContext.Provider>
    </RolesProvider>
    </StoryStartContext.Provider>
  );
}

export default App;
