/**
 * PreviewWindow - Standalone page for story preview in a separate window
 *
 * This component receives story data via postMessage from the parent builder window
 * and renders the preview. It auto-reloads when the story changes.
 */

import { beatTypeLabel } from '../utils/changeBeatType';
import { isAppleFmServe } from '../services/providers/appleFoundationModels';
import { cancelSimulation } from '../services/storySimulation';
import { simulationProgressShort } from '../components/debug/debugWording';
import type { SimulationProgress } from '@asaps/core';
import React, { useState, useEffect, useCallback, useRef, useLayoutEffect, useMemo } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Type, Zap, ZoomIn, ZoomOut, Maximize2, Package, ChevronDown, ChevronRight, Database, RefreshCw, Info, PanelRightClose, PanelRightOpen, Speech, Download, Mic, MicOff, MessagesSquare } from 'lucide-react';
import { Story, StoryEngine, Beat, BeatTypeRegistry, findSpeakerCharacter, findSpeakerCharacterId, speakerLabel } from '@asaps/core';
import type { StatePreset, IAIService } from '@asaps/core';
import { UI_STRING_DEFAULTS, setUIStrings, translateLoadingMessage, buildLoadingTranslationMap, type UIStringKey } from '@asaps/core';
import { harvestPickPropData, buildRuntimeInventoryItems, resolveItemDefinitionIcons, itemCatalogFor, ConversationHistoryPanel } from '@asaps/renderer';
import type { ConversationLine } from '@asaps/core';
import { ReactRenderer, getAudioManager, beatSuppressesScreenHuds, toMeterCounterData, resolveMeterFrame, ScreenHudLayer, buildScreenHudLayout, computeStageFitScale, type ScreenHudCharacter } from '@asaps/renderer';
import { storyUsesAffect, anyLiveAffect } from '../utils/storyUsesAffect';
import { convertGlobalSettingsToTheme } from '../utils/themeConverter';
import { initializeBeatLocations } from '../utils/SchemaLocationInitializer';
import { resolveLayoutMode } from '../utils/projectLayoutMode';
import type { PreviewMessage, SerializedStoryData } from '../services/PreviewWindowManager';
import type { Asset } from '../components/assets/AssetManager';
import type { Character } from '../types/character';
import { generatePathPresetsAsync, groupPresetsByOutcome, type GeneratedPreset, type InputTextBeatInfo } from '../services/PathBasedPresetGenerator';
import { InputTextValuesModal } from '../components/preview/InputTextValuesModal';
import { getSavedAIConfig, getRuntimeAIConfig } from '../hooks/useAI';
import { getTTSService, WebSpeechProvider, OpenAITTSProvider, ElevenLabsProvider, CustomTTSProvider, LocalTTSProvider } from '../services/tts';
import { getSavedTTSConfig } from '../hooks/useTTS';
import { autoSpeakerVoices, autoVoicesApply, speakerGenders, speakerNameGroups, voicesUnderAllNames } from '../services/tts/autoVoices';
import { getSTTService, WebSpeechSTTProvider, WhisperSTTProvider, LocalSTTProvider, VoskSTTProvider, WhisperCppSTTProvider } from '../services/stt';
import { getSavedSTTConfig } from '../hooks/useSTT';
import { resolvePortraitUrl } from '../utils/speakerUtils';
import { CharacterAffectPanel } from '../components/characters/CharacterAffectPanel';
import { MockSensorPanel } from '../components/preview/MockSensorPanel';
import { rolesToSeedAtStart, type RoleHolderSource } from '../utils/rolePreview';
import { beatCastRoles } from '../utils/roleFindings';
import { usePersistedState } from '../utils/persistedState';
import { preloadFonts } from '../utils/fontRegistry';
import {
  createRuntimeAIService,
  createProxyTransport,
  createDirectAnthropicTransport,
  createDirectOpenAITransport,
} from '@asaps/core';

// Design canvas when the project sets none (Project Settings → canvas).
/** Start states shown per group before "Show more". */
const PRESETS_SHOWN = 3;
const DEFAULT_STAGE_WIDTH = 1024;
const DEFAULT_STAGE_HEIGHT = 768;

/** The project's design canvas: the size the exported player draws at. */
function designStageOf(settings: any): { width: number; height: number } {
  return {
    width: settings?.project?.width || DEFAULT_STAGE_WIDTH,
    height: settings?.project?.height || DEFAULT_STAGE_HEIGHT,
  };
}

/**
 * Phase 1 — viewport presets for the PW viewport switcher.
 * The dimensions are stage-canvas pixels (CSS px); the stage wrapper
 * clamps to these so responsive layouts reflow as they would on the
 * target device. Fixed-canvas projects render their design dims with
 * a CSS transform-scale fit (current behavior, no change).
 *
 * Each preset is orientation-aware: the orientation field lets the
 * project-level orientation lock filter the list. If the project
 * locks 'portrait', landscape presets are disabled (and the rotate-
 * device overlay would fire at runtime anyway — see P2.5-2). The
 * 'auto' preset always passes the filter.
 */
export const VIEWPORT_PRESETS: ReadonlyArray<{
  id: string;
  label: string;
  width: number;
  height: number;
  orientation: 'auto' | 'portrait' | 'landscape';
}> = [
  { id: 'auto',        label: 'Fit window',        width: 0,    height: 0,    orientation: 'auto' },
  { id: 'desktop',     label: 'Desktop · 1280×800', width: 1280, height: 800,  orientation: 'landscape' },
  { id: 'tablet-l',    label: 'Tablet landscape · 1024×768', width: 1024, height: 768, orientation: 'landscape' },
  { id: 'tablet-p',    label: 'Tablet portrait · 768×1024',  width: 768,  height: 1024, orientation: 'portrait' },
  { id: 'phone-l',     label: 'Phone landscape · 740×360',   width: 740,  height: 360,  orientation: 'landscape' },
  { id: 'phone-p',     label: 'Phone portrait · 390×740',    width: 390,  height: 740,  orientation: 'portrait' },
];

// Proxy endpoint for CORS-blocked requests (custom baseUrls)
// Match OpenAIProvider's logic: prefer same-origin proxy (Vite dev plugin
// at port 5173) over the legacy stand-alone api server on :3001 which
// requires a separate `npm run dev:api`. The hardcoded :3001 fallback
// caused ERR_CONNECTION_REFUSED at runtime when the user hadn't started
// dev:api, even though the same builder-side calls (story-gen, Ideator)
// worked fine through the Vite plugin.
//
// In production Electron the port is not 5173, so we fall back to :3001
// which the packaged build is expected to provide. (See
// OpenAIProvider.ts:41-43 — the same heuristic lives there.)
const isViteDev =
  typeof window !== 'undefined' && window.location?.port === '5173';
const CLAUDE_PROXY_ENDPOINT = isViteDev
  ? '/api/ai/claude'
  : 'http://localhost:3001/api/ai/claude';
const OPENAI_PROXY_ENDPOINT = isViteDev
  ? '/api/ai/openai'
  : 'http://localhost:3001/api/ai/openai';

/**
 * Create an AI service adapter that implements IAIService interface.
 *
 * The per-provider orchestration (request bodies, response parsing, JSON
 * extraction + repair, image analysis, thinking-block stripping) lives in
 * @asaps/core's shared runtime adapter — this function only maps the saved
 * builder AI config to a provider family + transport:
 *   - remote custom baseUrl → the builder CORS proxy (contract unchanged)
 *   - localhost / official endpoints → direct fetch
 */
/** Fired when the AI provider rejects the configured key; the Preview shows it. */
const AI_AUTH_ERROR_EVENT = 'asaps:ai-auth-error';

/** A failed AI call that means "this key/account can't be used", not "try again". */
export function isAIAuthError(error: unknown): boolean {
  const text = error instanceof Error ? error.message : String(error ?? '');
  return /\b(401|403)\b|invalid_api_key|incorrect api key|authentication_error|permission_error|invalid x-api-key/i.test(text);
}

/**
 * Report rejected keys instead of leaving them in the console. Every AI beat
 * has its own fallback (an error message, a fallback exit, a default branch),
 * so a story with a dead key keeps playing and looks merely odd — the author
 * needs to be told the key is the problem.
 */
function reportAuthErrors(service: IAIService, provider: string): IAIService {
  return new Proxy(service, {
    get(target, prop, receiver) {
      const value = Reflect.get(target, prop, receiver);
      if (typeof value !== 'function') return value;
      return (...args: unknown[]) => {
        const result = value.apply(target, args);
        if (result && typeof (result as Promise<unknown>).catch === 'function') {
          (result as Promise<unknown>).catch((error: unknown) => {
            if (isAIAuthError(error)) {
              window.dispatchEvent(new CustomEvent(AI_AUTH_ERROR_EVENT, {
                detail: { provider, message: error instanceof Error ? error.message : String(error) },
              }));
            }
          });
        }
        return result;
      };
    },
  });
}

function createAIServiceAdapter(): IAIService | null {
  // In-story AI: the runtime provider when one is chosen (AI settings ▸
  // Provider for in-story AI), else the authoring one with its runtime model.
  const savedConfig = getRuntimeAIConfig(getSavedAIConfig());
  console.log('[PreviewWindow] Loaded AI config:', savedConfig ? {
    provider: savedConfig.provider,
    providerType: savedConfig.providerType,
    hasApiKey: !!savedConfig.apiKey,
    hasBaseUrl: !!savedConfig.baseUrl,
    baseUrl: savedConfig.baseUrl,
    model: savedConfig.model,
  } : null);

  // For local providers with a baseUrl, API key is optional
  const hasValidConfig = savedConfig && (savedConfig.apiKey || savedConfig.baseUrl);
  if (!hasValidConfig) {
    console.log('[PreviewWindow] No AI configuration found');
    return null;
  }

  console.log('[PreviewWindow] Creating AI service adapter for provider:', savedConfig.provider);

  // Use proxy only for remote custom URLs (not localhost)
  // Apple's `fm serve` is local but refuses browser requests, so it goes
  // through the relay like a remote URL (appleFoundationModels.ts).
  const isLocalUrl = (savedConfig.baseUrl?.includes('localhost') || savedConfig.baseUrl?.includes('127.0.0.1'))
    && !isAppleFmServe(savedConfig.baseUrl, savedConfig.model);
  const useProxy = !!savedConfig.baseUrl && !isLocalUrl;

  if (savedConfig.provider === 'claude') {
    const transport = useProxy
      ? createProxyTransport({
          endpoint: CLAUDE_PROXY_ENDPOINT,
          baseUrl: savedConfig.baseUrl!,
          apiKey: savedConfig.apiKey,
        })
      // Direct fetch — official Anthropic endpoint, or a local
      // Claude-compatible baseUrl.
      : createDirectAnthropicTransport({
          apiKey: savedConfig.apiKey,
          baseUrl: isLocalUrl ? savedConfig.baseUrl : undefined,
        });
    return reportAuthErrors(createRuntimeAIService({
      family: 'anthropic',
      // Runtime override first — the authoring flagship is measurably the
      // wrong model for a player waiting mid-story (see AI settings).
      model: savedConfig.model,
      transport,
      logPrefix: '[PreviewWindow]',
    }), 'Claude');
  }

  // OpenAI-compatible provider (also used for local/Ollama)
  const transport = useProxy
    ? createProxyTransport({
        endpoint: OPENAI_PROXY_ENDPOINT,
        baseUrl: savedConfig.baseUrl!,
        apiKey: savedConfig.apiKey,
      })
    : createDirectOpenAITransport({
        apiKey: savedConfig.apiKey || 'ollama', // Ollama doesn't need a real key
        baseUrl: isLocalUrl ? savedConfig.baseUrl : undefined,
      });
  return reportAuthErrors(createRuntimeAIService({
    family: 'openai',
    model: savedConfig.model,
    transport,
    logPrefix: '[PreviewWindow]',
  }), savedConfig.baseUrl ? 'the AI provider' : 'OpenAI');
}

/** Debug → Roles: why this character plays the role in this run. */
const ROLE_SOURCE_LABELS: Record<RoleHolderSource | 'default', string> = {
  preview: 'from Preview as',
  random: 'drawn at random',
  story: 'chosen in the story',
  debug: 'set here',
  default: 'default (not chosen yet)',
};

interface PreviewData {
  storyData?: SerializedStoryData;
  beatId?: string;
  statePreset?: StatePreset;
  settings?: any;
  projectSettings?: { width: number; height: number };
  assets?: Asset[];
  characters?: Character[];
  emotionPalette?: import('@asaps/core').EmotionDefinition[];
  traitModulations?: import('@asaps/core').TraitEmotionWeight[];
  themeAssets?: any;
  activeLanguage?: string | null;
  /** Translated speaker name → the name its voice is kept under (utils/speakerAliases). */
  speakerAliases?: Record<string, string>;
  /** The story's speakers as the TTS menu lists them (services/tts/autoVoices). */
  speakers?: string[];
  /** Staged uiStrings translations for the active language (offline path). */
  uiStrings?: Record<string, string> | null;
  /** The editor's "Preview as" casting (role id → character id). */
  rolePreviewCasting?: Record<string, string>;
}

/** Convert a BCP 47 language code to a readable language name (e.g., 'es' → 'Spanish') */
function getLanguageName(code: string): string {
  try {
    const names = new Intl.DisplayNames(['en'], { type: 'language' });
    return names.of(code) || code;
  } catch {
    return code;
  }
}

/** Wrap an IAIService adapter to append language directives to all prompts */
function createLanguageAwareAdapter(
  adapter: IAIService,
  targetLanguageCode: string,
  sourceLanguageCode: string
): IAIService {
  const targetLang = getLanguageName(targetLanguageCode);
  const sourceLang = getLanguageName(sourceLanguageCode);

  return {
    async generateContent(prompt, options) {
      const directive = `\n\nYou MUST write your response entirely in ${targetLang}. The author's instructions are in ${sourceLang} — follow them but respond in ${targetLang}.`;
      return adapter.generateContent(prompt + directive, options);
    },

    async generateDialog(request) {
      const directive = `\n\nGenerate ALL dialog text, NPC speech, and player choice options in ${targetLang}.`;
      return adapter.generateDialog({
        ...request,
        prompt: request.prompt + directive,
      });
    },

    async generateConversationTurn(request) {
      if (!adapter.generateConversationTurn) throw new Error('generateConversationTurn not available');
      const directive = `\nYou MUST respond entirely in ${targetLang}.`;
      return adapter.generateConversationTurn({
        ...request,
        systemPrompt: request.systemPrompt + directive,
      });
    },

    async classifyContent(prompt, categories) {
      const directive = `\n\nThe player's context may be in ${targetLang}. The category names are in ${sourceLang}. Evaluate regardless of language. Respond with ONLY the category name.`;
      return adapter.classifyContent(prompt + directive, categories);
    },

    async analyzeImage(image, prompt, options) {
      if (!adapter.analyzeImage) throw new Error('analyzeImage not available');
      const directive = `\n\nYou MUST write your answer entirely in ${targetLang}.`;
      return adapter.analyzeImage(image, prompt + directive, options);
    },
  };
}

/**
 * Pre-translate the runtime UI-string catalog (loading messages, renderer
 * chrome, default button labels — see UI_STRING_DEFAULTS in @asaps/core)
 * via a single batch AI call. Returns:
 *   - byEnglish: english-template → translated (for translateLoadingMessage)
 *   - byKey:     catalog key → translated (for setUIStrings)
 */
async function preTranslateUIStrings(
  aiService: IAIService,
  targetLanguage: string,
): Promise<{ byEnglish: Map<string, string>; byKey: Partial<Record<UIStringKey, string>> }> {
  const keys = Object.keys(UI_STRING_DEFAULTS) as UIStringKey[];
  const allMessages = keys.map(k => UI_STRING_DEFAULTS[k]);
  const targetLang = getLanguageName(targetLanguage);

  try {
    const response = await aiService.generateContent(
      `Translate these UI strings to ${targetLang}. Keep {name}, {title} and {count} placeholders exactly as written. Keys containing button labels must be very short. Return ONLY a JSON array of translated strings in the same order, nothing else.\n\n${JSON.stringify(allMessages)}`,
      { maxTokens: 1000 },
    );

    const jsonMatch = response.match(/\[[\s\S]*\]/);
    if (!jsonMatch) return { byEnglish: new Map(), byKey: {} };

    const translations: string[] = JSON.parse(jsonMatch[0]);
    const byEnglish = new Map<string, string>();
    const byKey: Partial<Record<UIStringKey, string>> = {};
    keys.forEach((key, i) => {
      if (translations[i] && typeof translations[i] === 'string') {
        byEnglish.set(UI_STRING_DEFAULTS[key], translations[i]);
        byKey[key] = translations[i];
      }
    });

    console.log(`[PreviewWindow] Pre-translated ${byEnglish.size}/${allMessages.length} UI strings to ${targetLang}`);
    return { byEnglish, byKey };
  } catch (error) {
    console.warn('[PreviewWindow] Failed to pre-translate UI strings:', error);
    return { byEnglish: new Map(), byKey: {} };
  }
}

/**
 * B8 (debug-legibility flagship, final piece): state values in the debug
 * rail are EDITABLE — the engine setters existed all along, the rail just
 * never offered inputs. Commit on Enter or blur, Escape reverts; the
 * variableChanged/counterChanged events the rail and every HUD already
 * subscribe to do the propagation.
 */
/** Values longer than this get their own full-width, multi-line row in the
 *  debug panel instead of the 6rem inline field (a long string variable was
 *  unreadable — the field clipped it to its first ~10 characters). */
const DEBUG_VALUE_LONG = 14;

const DebugValueInput: React.FC<{
  display: string;
  numeric?: boolean;
  onCommit: (raw: string) => void;
  className?: string;
}> = ({ display, numeric, onCommit, className }) => {
  const baseClass =
    'font-mono text-xs bg-transparent border border-transparent rounded px-1 ' +
    'hover:border-gray-300 focus:border-blue-400 focus:bg-white focus:outline-none ';
  if (!numeric && display.length > DEBUG_VALUE_LONG) {
    // Long value: a textarea sized to its content (grows with the text, capped
    // so a huge JSON blob doesn't swallow the panel — it scrolls past 8 rows).
    // Enter commits, Shift+Enter inserts a newline inside a string.
    const rows = Math.min(8, Math.max(1, Math.ceil(display.length / 30)));
    return (
      <textarea
        key={display}
        rows={rows}
        defaultValue={display}
        title={display}
        spellCheck={false}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            (e.target as HTMLTextAreaElement).blur();
          }
          if (e.key === 'Escape') {
            (e.target as HTMLTextAreaElement).value = display;
            (e.target as HTMLTextAreaElement).blur();
          }
          e.stopPropagation();
        }}
        onBlur={(e) => {
          const raw = e.target.value.trim();
          if (raw !== display && raw !== '') onCommit(raw);
        }}
        className={baseClass + 'w-full text-left break-all resize-y leading-snug ' + (className || '')}
      />
    );
  }
  return (
    <input
      // Re-key on external value change so engine-driven updates refresh the
      // field, while keystrokes never fight a controlled re-render.
      key={display}
      type={numeric ? 'number' : 'text'}
      defaultValue={display}
      title={display}
      onKeyDown={(e) => {
        if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
        if (e.key === 'Escape') {
          (e.target as HTMLInputElement).value = display;
          (e.target as HTMLInputElement).blur();
        }
        e.stopPropagation();
      }}
      onBlur={(e) => {
        const raw = e.target.value.trim();
        if (raw !== display && raw !== '') onCommit(raw);
      }}
      className={baseClass + 'text-right ' + (className || '')}
    />
  );
};

export const PreviewWindow: React.FC = () => {
  const [previewData, setPreviewData] = useState<PreviewData | null>(null);
  const [story, setStory] = useState<Story | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isWaitingToStart, setIsWaitingToStart] = useState(false); // Ready to preview but waiting for user click
  const [startBlockedReason, setStartBlockedReason] = useState<string | null>(null);
  // Set when the run loop ends on its own (not via Stop/Pause) — used to
  // show a visible "story ended here" notice instead of a silent stop,
  // which reads as a dead click on beats with no outgoing connection.
  const [endedNotice, setEndedNotice] = useState<string | null>(null);
  const missingLinkRef = useRef<{ beatId: string; missingBeatId: string } | null>(null);
  // A choice the author hasn't linked yet was clicked: the beat stays, this says which choice.
  const [unlinkedNotice, setUnlinkedNotice] = useState<string | null>(null);
  const stopRequestedRef = useRef(false);
  const [currentBeat, setCurrentBeat] = useState<Beat | null>(null);


  /* HUD explanation (overlay trigger). Beats carrying `explainHuds` annotate
     the live HUDs on entry and are held INERT until acknowledged, so the
     interactor can't click past the explanation. Acknowledged beats are
     remembered for the playthrough — a tutorial that re-fires every visit
     becomes the nuisance it was meant to prevent. */
  const [explainAcknowledged, setExplainAcknowledged] = useState<Record<string, boolean>>({});
  const [startBeatId, setStartBeatId] = useState<string | null>(null);
  // Mid-story starts are an explicit MODE, not an inference from editor
  // selection. 'beginning' (default): the play button plays the story from
  // the top; clicking beats in the editor only updates the second start
  // button's label. 'selected': the expert loop — the editor's selection
  // arms the preview live and the "start as if…" state picker appears.
  const [startMode, setStartMode] = useState<'beginning' | 'selected'>('beginning');
  const startModeRef = useRef(startMode);
  startModeRef.current = startMode;
  /** The editor's currently-selected beat, tracked regardless of mode so the
   *  "From «beat»" button always names the live selection. */
  const [editorSelectedBeatId, setEditorSelectedBeatId] = useState<string | null>(null);
  const [scale, setScale] = useState(1);
  const [fitScale, setFitScale] = useState(1);
  // Phase 1 — viewport preset. `null` = no override; the stage takes
  // the project's design dimensions and the existing fit-to-window
  // logic handles sizing. When a preset is selected the stage wrapper
  // is clamped to those pixel dimensions so responsive layouts
  // reflow as they would on that device. Fixed-canvas projects still
  // render at their design dims (CSS transform scales them down to
  // fit the preset window, the legacy behavior).
  const [previewViewport, setPreviewViewport] = useState<
    null | { id: string; width: number; height: number; label: string }
  >(null);
  const [isAutoFit, setIsAutoFit] = useState(true);
  /** The project's design canvas (Project Settings), as the export uses it. */
  const designStage = useMemo(
    () => designStageOf(previewData?.settings),
    [previewData?.settings?.project?.width, previewData?.settings?.project?.height],
  );
  const designStageRef = useRef(designStage);
  designStageRef.current = designStage;
  /** Stage box currently on screen — the device preset when one is chosen. */
  const activeStage = useMemo(
    () => ({
      width: previewViewport ? previewViewport.width : designStage.width,
      height: previewViewport ? previewViewport.height : designStage.height,
    }),
    [previewViewport, designStage],
  );
  /**
   * The box the screen HUDs are laid out in, as in the exported player: a
   * screen painted on the fitted stage (a fixed canvas) has its panels on
   * that stage, scaled with it; one flowed onto the window (responsive) has
   * them on the window. With a device preset the panels of a fixed canvas
   * used to be laid out for the preset's box instead: in the letterbox
   * beside the stage, where an exported story never shows them, and the
   * stage was told of them in the wrong coordinates.
   */
  const [paintedStage, setPaintedStage] = useState<'stage' | 'window' | undefined>(undefined);
  const hudOnWindow = (paintedStage ?? (previewData?.settings?.project?.layoutMode === 'responsive' ? 'window' : 'stage')) === 'window';
  const hudStage = hudOnWindow ? activeStage : designStage;
  const hudScale = hudOnWindow ? 1 : computeStageFitScale(activeStage, designStage, 'fit');
  // Ref mirror so renderer-setup code (which runs outside React's render
  // cycle) always reads the current preset.
  const previewViewportRef = useRef<null | { id: string; width: number; height: number; label: string }>(null);
  useEffect(() => {
    previewViewportRef.current = previewViewport;
    (rendererRef.current as any)?.setViewportOverride?.(
      previewViewport ? { width: previewViewport.width, height: previewViewport.height } : undefined
    );
  }, [previewViewport]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [ttsEnabled, setTtsEnabled] = useState(() => {
    try { return localStorage.getItem('asaps_tts_enabled') !== 'false'; } catch { return true; }
  });
  const [sttEnabled, setSttEnabled] = useState(() => {
    try { return localStorage.getItem('asaps_stt_enabled') === 'true'; } catch { return false; }
  });
  const [animationEnabled, setAnimationEnabled] = useState(true);
  const [inventoryVisible, setInventoryVisible] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');
  const [showBeatMenu, setShowBeatMenu] = useState(false);
  const [showPresetMenu, setShowPresetMenu] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<StatePreset | null>(null);
  const [generatedPresets, setGeneratedPresets] = useState<GeneratedPreset[]>([]);
  const [totalPathCount, setTotalPathCount] = useState(0);
  const [isGeneratingPresets, setIsGeneratingPresets] = useState(false);
  const [presetProgress, setPresetProgress] = useState<SimulationProgress | null>(null);
  const [expandedPresetGroups, setExpandedPresetGroups] = useState<Set<string>>(new Set());
  // Input text values modal state
  const [showInputTextModal, setShowInputTextModal] = useState(false);
  // The AI provider rejected the key (401/403) — shown over the stage until
  // dismissed, instead of only in the console.
  const [aiAuthError, setAiAuthError] = useState<{ provider: string; message: string } | null>(null);
  useEffect(() => {
    const onAuthError = (e: Event) => setAiAuthError((e as CustomEvent).detail);
    window.addEventListener(AI_AUTH_ERROR_EVENT, onAuthError);
    return () => window.removeEventListener(AI_AUTH_ERROR_EVENT, onAuthError);
  }, []);
  const [pendingInputTextBeats, setPendingInputTextBeats] = useState<InputTextBeatInfo[]>([]);
  const [pendingPreset, setPendingPreset] = useState<StatePreset | null>(null);
  // The start state chosen automatically (the only path to the start beat)
  // still needs the player's typed answers. Starting it used to skip the
  // values dialog and run on placeholders ("PlayerLocation"), so AI beats
  // branched and searched on nonsense. True once the author answered (or
  // chose placeholders) for the current automatic state.
  const typedValuesSettledRef = useRef(false);
  // Last answers typed per variable, to pre-fill the dialog next time.
  const lastTypedValuesRef = useRef<Record<string, string | number>>({});
  // Whether the dialog was opened by a Start click (start running after it)
  // rather than by picking a path in the menu (start paused, as before).
  const valuesDialogFromStartRef = useRef(false);
  // Debug rail: OFF by default (the eval's flagship legibility finding —
  // ~40% of the window went to a variable dump before anything ran) and
  // persisted, so authors who live in it keep it with one click ever.
  const [showDebugPanel, setShowDebugPanel] = usePersistedState<boolean>('asaps_ui_pw_debug', false);
  // Message history (Project Settings → HUD → Message history): the
  // conversations played so far, opened from the toolbar.
  const [messagesOpen, setMessagesOpen] = useState(false);
  // True while an explainHuds beat is showing its callouts unacknowledged.
  const explainOverlayActive = !!(
    currentBeat && (currentBeat as any).explainHuds && !explainAcknowledged[currentBeat.id]
  );

  const [debugInfo, setDebugInfo] = useState<{
    visitedBeats?: string[];
    /** Beats injected by the start-state preset (mid-story start), NOT
     *  actually visited in this run — the debug panel badges them. */
    seededBeats?: string[];
    variables?: Record<string, any>;
    counters?: Record<string, number>;
    inventory?: Array<{ name: string; quantity: number }>;
    timers?: Record<string, any>;
    /** Per character: the active variant (drawn or chosen) and whether their
     *  HUD shows yet — the runtime's automatic character state. */
    characters?: Array<{
      id: string;
      code: string;
      variantId?: string;
      variants: Array<{ id: string; name: string }>;
      drawn: boolean;
      hud: 'shown' | 'until first appearance' | 'until a variant is chosen';
      /** No visible counter, inventory or mood frame: the HUD has nothing to show. */
      hudEmpty: boolean;
    }>;
    /** Cast roles: who plays each now, and whether anything has cast it yet. */
    roles?: Array<{ id: string; name: string; holder: string | null; cast: boolean; source: RoleHolderSource | 'default'; candidates: Array<{ id: string; name: string }> }>;
  }>({});
  const [activeTimers, setActiveTimers] = useState<any[]>([]);

  const containerRef = useRef<HTMLDivElement>(null);

  /* Hold the beat inert while its HUD explanation is up. `inert` blocks
     pointer clicks, keyboard/Tab focus AND screen-reader traversal in one
     attribute — no per-beat plumbing, and the screen stays fully legible
     (no dimming scrim fighting the thing we're asking them to look at).
     The callout layer sits outside this subtree, so its acknowledge button
     stays live. */
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (explainOverlayActive) el.setAttribute('inert', '');
    else el.removeAttribute('inert');
    return () => { el.removeAttribute('inert'); };
  }, [explainOverlayActive]);
  const previewAreaRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<ReactRenderer | null>(null);
  const engineRef = useRef<StoryEngine | null>(null);
  const countersRef = useRef<Record<string, number>>({});
  const charCountersRef = useRef<Record<string, Record<string, number>>>({});

  // Beat ids marked visited by the applied start-state preset rather than by
  // actual playthrough — lets the debug panel distinguish "seeded" from
  // "visited in this run". Reset on every (re)start.
  const seededBeatsRef = useRef<Set<string>>(new Set());
  const previewDataRef = useRef<PreviewData | null>(null);
  /** The editor's "Preview as" casting, latest (initial data or ROLE_PREVIEW). */
  const rolePreviewCastingRef = useRef<Record<string, string>>({});
  /** Where each role's current holder came from in this run (Debug → Roles). */
  const roleSourceRef = useRef<Record<string, { holder: string; source: RoleHolderSource }>>({});

  /**
   * Screen-docked HUDs for the beat on screen, assembled by the same builder
   * the Visual Editor uses. Computed before the stage renders, because the
   * stage needs the resulting boxes to keep its text out from under them —
   * this used to be built inline further down the tree, where nothing above
   * could see it.
   *
   * `debugInfo` is a dependency on purpose: it changes whenever affect moves,
   * which is exactly when a bound meter's value and its band phrase change.
   */
  /** A message-history line's speaker picture: the state the line showed, else the portrait. */
  const resolveLinePicture = (line: ConversationLine): string | undefined => {
    const pd = previewDataRef.current;
    if (!pd?.characters?.length) return undefined;
    const assets = pd.assets || [];
    const urlOf = (visual: any): string | undefined => {
      const asset = visual?.assetId ? assets.find((a: any) => a.id === visual.assetId) : undefined;
      return asset?.url || (visual?.image && !String(visual.image).startsWith('blob:') ? visual.image : undefined);
    };
    const ch: any = (line.characterId && pd.characters.find((x: any) => x.id === line.characterId))
      || findSpeakerCharacter(line.speaker, pd.characters as any[]);
    if (!ch) return line.fromPlayer ? undefined : resolvePortraitUrl(line.speaker, pd.characters, assets);
    const state = line.speakerState ? (ch.states || []).find((st: any) => st.id === line.speakerState) : undefined;
    return urlOf(state?.visual) || urlOf(ch.portrait) || ch.portrait?.image;
  };

  const screenHud = useMemo(() => {
    const ctx = engineRef.current?.getContext();
    if (!ctx) return null;
    // Chrome-free beats (title screens by default) show no screen HUDs at all,
    // the same rule the renderer applies to its own timer and countdown.
    if (beatSuppressesScreenHuds(currentBeat?.type, {
      showOnTitleScreen: (previewDataRef.current?.settings?.hudOverlays as any)?.showOnTitleScreen,
    })) return null;

    const chars = previewDataRef.current?.characters || [];
    const assetsList = previewDataRef.current?.assets || [];
    void debugInfo;
    // Item pictures and labels from pickProp / inventory beats, walked once
    // and only when some character has an inventory HUD.
    let harvestCache: ReturnType<typeof harvestPickPropData> | null = null;
    const inventoryHarvest = () => harvestCache ??= harvestPickPropData(
      (ctx as any).getStory?.()?.getAllBeats?.() || [],
      (assetId: string) => assetsList.find((a: any) => a.id === assetId)?.url,
    );

    // A character's HUDs wait until the player has met them (and their
    // variant is settled) — core isCharacterHudRevealed, shared with the
    // exported players.
    const isHudRevealed = (c: any): boolean => !!(ctx as any).isCharacterHudRevealed?.(c.id);

    const hudChars: ScreenHudCharacter[] = chars.filter(isHudRevealed).map((c: any) => {
      const merged: any = (ctx as any).getMergedCharacter?.(c.id) || c;
      const portraitAsset = merged.portrait?.assetId
        ? assetsList.find((a: any) => a.id === merged.portrait.assetId)
        : undefined;
      const scoped = charCountersRef.current[c.id] ?? charCountersRef.current[c.name] ?? {};
      const visibleCounters = (c.counters || []).filter((k: any) => k.visible);
      return {
        id: c.id,
        name: merged.displayName || merged.name || c.id,
        color: merged.color,
        portraitUrl: portraitAsset?.url || merged.portrait?.image,
        meterFrame: resolveMeterFrame(c as any),
        counters: visibleCounters.map((counter: any) =>
          toMeterCounterData(counter, c.id, ctx as any, scoped, (n: string) => countersRef.current[n]),
        ),
        inventoryFrame: c.inventoryFrame,
        // What the character carries NOW. The authored items are the
        // catalogue (names, labels, pictures), not a list to show as is.
        inventoryItems: c.inventoryFrame
          ? buildRuntimeInventoryItems(
            (ctx as any).getCharacterInventoryEntries?.(c.id) || [],
            resolveItemDefinitionIcons(itemCatalogFor(c, chars, (previewDataRef.current?.settings as any)?.items), (assetId: string) => assetsList.find((a: any) => a.id === assetId)?.url),
            inventoryHarvest(),
          )
          : [],
        moodFrame: c.moodFrame,
        mood: ctx.getCharacterMood(c.id),
      };
    });

    return buildScreenHudLayout({
      characters: hudChars,
      hudOverlays: previewDataRef.current?.settings?.hudOverlays,
      // The box the panels are drawn in (see hudStage): the authored stage
      // for a fixed canvas, the device preset's box for a flowed screen.
      // Layout and drawing must use the same one, or a corner panel drifts
      // from its corner by the difference.
      stage: hudStage,
    });
  }, [currentBeat, debugInfo, isRunning, hudStage.width, hudStage.height]);

  /* HUD explanation — one mechanism, two triggers. The standalone `explanation`
     beat annotates behind its own text screen (its continue button advances, so
     nothing competes with the acknowledge); the overlay trigger annotates any
     beat and gates it. Callouts read their positions from the layout above, so
     they cannot drift from the HUDs they point at. */
  const hudExplanation = useMemo(() => {
    const beat: any = currentBeat;
    if (!beat) return undefined;
    if (beat.type !== 'explanation' && !explainOverlayActive) return undefined;
    const theme: any = previewDataRef.current?.settings?.theme;
    return {
      captions: beat.resolvedCaptions ?? beat.captions,
      skipKinds: beat.skipKinds,
      onAcknowledge: explainOverlayActive
        ? () => setExplainAcknowledged((m) => ({ ...m, [beat.id]: true }))
        : undefined,
      accentColor: theme?.button?.backgroundColor,
      accentTextColor: theme?.button?.textColor,
      textColor: theme?.textBox?.textColor,
      backgroundColor: theme?.textBox?.backgroundColor,
      fontFamily: theme?.fonts?.textFont,
    };
  }, [currentBeat, explainOverlayActive]);

  // Hand the packed boxes to the renderer so stage text is laid out clear of
  // them instead of underneath.
  useEffect(() => {
    (rendererRef.current as any)?.setReservedHudRects?.(screenHud?.rects);
  }, [screenHud]);
  const loadingTranslationsRef = useRef<Map<string, string>>(new Map());
  const isElectronRef = useRef<boolean>(false);
  const stateChangeUnsubscribeRef = useRef<(() => void) | null>(null); // Cleanup previous listener
  const previewRunRef = useRef(0); // Which startPreview() is current (Restart)
  const handleRestartRef = useRef<((beatId?: string, preset?: StatePreset | null, pauseOnStart?: boolean) => void) | null>(null);
  const navigatedBeatIdRef = useRef<string | null>(null); // Track manually navigated beat to prevent STORY_UPDATE from overwriting

  // Keep previewData ref in sync so resolver closures always access latest data
  // Custom fonts are @font-face rules in the document that uses them; this
  // window is its own document, so it registers the project's fonts too.
  useEffect(() => {
    if (previewData?.assets) preloadFonts(previewData.assets);
  }, [previewData?.assets]);

  useEffect(() => {
    previewDataRef.current = previewData;
    if (previewData?.rolePreviewCasting) rolePreviewCastingRef.current = previewData.rolePreviewCasting;
  }, [previewData]);

  // Detect if running in Electron (synchronous, before effects)
  useEffect(() => {
    isElectronRef.current = typeof window !== 'undefined' &&
      !!(window as any).electronAPI?.onPreviewMessage;
  }, []);

  // Ref-based message handler so the IPC callback always uses the latest state
  // This avoids the need to tear down and re-register the IPC listener when state changes
  const handleMessageRef = useRef<(event: MessageEvent) => void>();

  // Update the message handler whenever relevant state changes
  useEffect(() => {
    handleMessageRef.current = (event: MessageEvent) => {
      // Verify origin for security
      if (event.origin !== window.location.origin) return;

      const message = event.data as PreviewMessage;
      if (!message || typeof message.type !== 'string') return;

      console.log('[PreviewWindow] Received message:', message.type);

      switch (message.type) {
        case 'STORY_UPDATE':
          if (message.payload) {
            const payloadBeatId = message.payload.beatId;
            const firstBeatId = message.payload.storyData?.firstBeatId;

            console.log('[PreviewWindow] STORY_UPDATE received:', {
              payloadBeatId,
              firstBeatId,
              hasAutoStarted: hasAutoStarted.current,
              isWaitingToStart
            });

            setPreviewData(message.payload);
            setConnectionStatus('connected');

            // The editor's selection is always tracked (it names the
            // "From «beat»" button) but only ARMS the preview in
            // selected-beat mode.
            if (payloadBeatId != null) {
              setEditorSelectedBeatId(String(payloadBeatId));
            }

            // On first load (no story running), show "waiting to start" at
            // the BEGINNING. Opening the preview used to silently adopt the
            // editor's selected beat as the start — and a beat is essentially
            // always selected, so every plain open landed in start-from-beat
            // mode. Mid-story starts are now the explicit 'selected' mode.
            if (!hasAutoStarted.current) {
              console.log('[PreviewWindow] STORY_UPDATE: first load, waiting to start from beginning');
              hasAutoStarted.current = true;
              setIsWaitingToStart(true);
            }
            // In selected-beat mode, an idle preview follows the editor's selection
            else if (payloadBeatId && startModeRef.current === 'selected' && !isWaitingToStart && !isRunning && !isPaused) {
              console.log('[PreviewWindow] STORY_UPDATE: beat changed to:', payloadBeatId);
              setStartBeatId(payloadBeatId);
              setIsWaitingToStart(true);
            }
            // Otherwise don't change startBeatId - just update the story data
          }
          break;

        case 'NAVIGATE_TO_BEAT':
          if (message.payload?.beatId) {
            console.log('[PreviewWindow] NAVIGATE_TO_BEAT:', message.payload.beatId);
            // Always remember the selection for the "From «beat»" button…
            setEditorSelectedBeatId(message.payload.beatId);
            // …but only re-arm the preview in selected-beat mode. In
            // from-the-beginning mode, clicking around the editor must never
            // hijack the play state.
            if (startModeRef.current !== 'selected') break;
            // Track this as a manual navigation to prevent STORY_UPDATE from overwriting
            navigatedBeatIdRef.current = message.payload.beatId;
            setStartBeatId(message.payload.beatId);
            // Mark as already started to prevent auto-start effect from running
            hasAutoStarted.current = true;
            // Stop any current execution and wait for user to click to start
            if (engineRef.current) {
              engineRef.current.stop();
            }
            if (rendererRef.current) {
              rendererRef.current.clear();
            }
            setIsRunning(false);
            setIsPaused(false);
            setIsWaitingToStart(true); // Show "click to start" state
            setCurrentBeat(null);
          }
          break;

        case 'STATE_PRESET':
          if (message.payload?.statePreset) {
            setSelectedPreset(message.payload.statePreset);
          }
          break;

        case 'ROLE_PREVIEW':
          // Read at the next start; a run in progress is left alone.
          rolePreviewCastingRef.current = message.payload?.rolePreviewCasting ?? {};
          break;

        case 'CLOSE':
          window.close();
          break;
      }
    };
  }, [isRunning, isPaused, isWaitingToStart]);

  // Register message listeners ONCE (stable across state changes)
  // The handler ref ensures we always process with latest state
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      handleMessageRef.current?.(event);
    };

    // Web: postMessage
    window.addEventListener('message', handleMessage);

    // Send PING to parent to indicate we're ready (web)
    if (window.opener) {
      window.opener.postMessage({ type: 'PING' }, window.location.origin);
      console.log('[PreviewWindow] Sent PING to parent');
    }

    // Electron: IPC listener (registered once, never torn down until unmount)
    const isElectron = typeof window !== 'undefined' &&
      !!(window as any).electronAPI?.onPreviewMessage;
    let unsubscribeIPC: (() => void) | undefined;

    if (isElectron) {
      const electronAPI = (window as any).electronAPI;
      if (electronAPI?.onPreviewMessage) {
        unsubscribeIPC = electronAPI.onPreviewMessage((message: PreviewMessage) => {
          handleMessage({ data: message, origin: window.location.origin } as MessageEvent);
        });

        // Send PING to main window (via main process relay) to indicate we're ready
        electronAPI.preview?.ping?.();
        console.log('[PreviewWindow] Sent PING to main window via IPC');
      }
      isElectronRef.current = true;
    }

    return () => {
      window.removeEventListener('message', handleMessage);
      unsubscribeIPC?.();
    };
  }, []); // Empty deps: register once, never re-register

  // Reconstruct story from serialized data
  useEffect(() => {
    if (!previewData?.storyData) {
      setStory(null);
      return;
    }

    try {
      const { storyData } = previewData;
      const registry = BeatTypeRegistry.getInstance();

      // Create new Story object
      const newStory = new Story({
        title: storyData.title,
        author: storyData.author || 'Unknown',
        firstBeatId: storyData.firstBeatId,
      });

      // Apply project-level emotion palette so runtime fireEmotion uses the
      // author's weights / decay rates rather than core defaults.
      if (previewData.emotionPalette && previewData.emotionPalette.length > 0) {
        newStory.setEmotionPalette(previewData.emotionPalette);
      }
      // Apply trait → emotion modulations so per-character traits scale
      // incoming deltas (Step 6).
      if (previewData.traitModulations) {
        newStory.setTraitModulations(previewData.traitModulations);
      }

      // Register characters on the runtime story. Without this,
      // getMergedCharacter / variant lookups can't find Alex (or any
      // character with variants), so setCharacterVariant fires but the
      // merged character is undefined and seedCharacterAffectFor early-
      // returns — leaving the variant's initialMood unapplied.
      if (previewData.characters && previewData.characters.length > 0) {
        newStory.setCharacters(previewData.characters as any[]);
      }

      // Forward project-level GlobalSettings onto the runtime story.
      // XR beats (GpsLocationBeat, IndoorLocationBeat) read
      // settings.location at performAction time for permission policy,
      // default radius, mock location seed, and venue.beacons. Without
      // this call the beats see {} and silently fall back to defaults
      // — including showing "target beacon not configured" even when
      // beacons ARE authored.
      if (previewData.settings) {
        newStory.setSettings(previewData.settings);
      }

      // Clusters, for their ambient sounds: a beat looks up its cluster's
      // sound on the story, and Preview never set them, so ambient sounds
      // stayed silent here (user report, 2026-10-21).
      if (Array.isArray((storyData as any).clusters)) {
        newStory.setClusters((storyData as any).clusters);
      }

      // Reconstruct beats from serialized data
      for (const beatData of storyData.beats) {
        if (beatData.type === 'panorama') {
          console.log(`[PreviewWindow] Reconstructing panorama beat "${beatData.id}" — hotspots in parameters:`, beatData.parameters?.hotspots?.length ?? 0, beatData.parameters?.hotspots);
        }
        const beat = registry.createBeat(beatData.type, {
          ...beatData,
          parameters: beatData.parameters,
          connections: beatData.connections,
        });
        if (beatData.type === 'panorama') {
          console.log(`[PreviewWindow] After createBeat — hotspots on instance:`, (beat as any).hotspots?.length ?? 0, (beat as any).hotspots);
        }

        // Set position
        if (beatData.x !== undefined) beat.x = beatData.x;
        if (beatData.y !== undefined) beat.y = beatData.y;

        // Restore locations
        if (beatData.locations && beatData.locations.length > 0) {
          beat.locations = new Map(beatData.locations.map(loc => [loc.id || loc.name, loc]));
        }

        // Restore animations
        if (beatData.animations) {
          beat.animations = beatData.animations;
        }

        newStory.addBeat(beat);
      }

      setStory(newStory);
      console.log('[PreviewWindow] Reconstructed story:', newStory.getMetadata().title, 'with', storyData.beats.length, 'beats');
    } catch (error) {
      console.error('[PreviewWindow] Failed to reconstruct story:', error);
      setStory(null);
    }
  }, [previewData?.storyData]);

  // Track if we've auto-started (ref to persist across renders)
  const hasAutoStarted = useRef(false);

  // Note: hasAutoStarted is now only used to track if we've shown the initial "waiting to start" state

  // Stable fingerprint of a preset's game state, so an equivalent preset can
  // be recognized across regenerations. Key order is normalized.
  const presetStateSignature = (p: { state: StatePreset['state'] }): string => {
    const sortObj = (o: Record<string, any> | undefined) =>
      Object.fromEntries(Object.entries(o ?? {}).sort(([a], [b]) => a.localeCompare(b)));
    return JSON.stringify({
      v: sortObj(p.state.variables),
      c: sortObj(p.state.counters),
      i: [...(p.state.inventory ?? [])].sort(),
      b: [...(p.state.visitedBeats ?? [])].sort(),
      ...(p.state.snapshots ? { s: p.state.snapshots } : {}),
      ...(p.state.forgottenBeats?.length ? { f: [...p.state.forgottenBeats].sort() } : {}),
    });
  };

  // Auto-generate presets when story or start beat changes
  useEffect(() => {
    if (!story || !startBeatId) {
      setSelectedPreset(null);
      setGeneratedPresets([]);
      setTotalPathCount(0);
      return;
    }

    // Check if this is the first beat - no paths needed
    const firstBeatId = story.getMetadata().firstBeatId;
    if (startBeatId === firstBeatId) {
      setSelectedPreset(null);
      setGeneratedPresets([]);
      setTotalPathCount(0);
      return;
    }

    setIsGeneratingPresets(true);
    setPresetProgress(null);

    // The story's one simulation, in slices: the window stays usable.
    let current = true;
    const signal = { aborted: false };
    void (async () => {
      try {
        const result = await generatePathPresetsAsync(story, startBeatId, (p) => { if (current) setPresetProgress(p); }, signal);
        if (!current) return;
        setGeneratedPresets(result.presets);
        setTotalPathCount(result.totalPaths);
        console.log('[PreviewWindow] Generated', result.presets.length, 'unique states from', result.totalPaths, 'paths for beat:', startBeatId);

        // Preserve the author's chosen state across story edits — the core
        // expert loop is edit → verify, and wiping the selection on every
        // 300ms STORY_UPDATE forced a re-pick per iteration (~40×/session).
        // Keep it as long as an equivalent state still exists in the
        // regenerated set; otherwise fall back to the old behavior.
        setSelectedPreset(prev => {
          if (prev && result.presets.some(p => presetStateSignature(p.preset) === presetStateSignature(prev))) {
            return prev;
          }
          if (result.presets.length === 1) {
            typedValuesSettledRef.current = false;
            return {
              ...result.presets[0].preset,
              id: 'auto_0',
              createdAt: new Date().toISOString(),
              modifiedAt: new Date().toISOString(),
            };
          }
          return null;
        });
      } catch (error) {
        if (!current || (error as any)?.name === 'AbortError') return;
        console.error('[PreviewWindow] Failed to generate presets:', error);
        setGeneratedPresets([]);
        setTotalPathCount(0);
      } finally {
        if (current) setIsGeneratingPresets(false);
      }
    })();
    return () => {
      current = false;
      signal.aborted = true;
      cancelSimulation(story);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [story, startBeatId]);

  // Manual refresh handler for the refresh button
  const handleGeneratePresets = () => {
    if (!story || !startBeatId) return;
    setSelectedPreset(null);

    const firstBeatId = story.getMetadata().firstBeatId;
    if (startBeatId === firstBeatId) {
      setGeneratedPresets([]);
      setTotalPathCount(0);
      return;
    }

    setIsGeneratingPresets(true);
    void (async () => {
      try {
        const result = await generatePathPresetsAsync(story, startBeatId, setPresetProgress);
        setGeneratedPresets(result.presets);
        setTotalPathCount(result.totalPaths);
        if (result.presets.length === 1) {
          const preset: StatePreset = {
            ...result.presets[0].preset,
            id: 'auto_0',
            createdAt: new Date().toISOString(),
            modifiedAt: new Date().toISOString(),
          };
          setSelectedPreset(preset);
        }
      } catch (error) {
        console.error('[PreviewWindow] Failed to generate presets:', error);
        setGeneratedPresets([]);
        setTotalPathCount(0);
      } finally {
        setIsGeneratingPresets(false);
      }
    })();
  };

  // Group presets by outcome for display
  const presetsByOutcome = useMemo(() => {
    return groupPresetsByOutcome(generatedPresets);
  }, [generatedPresets]);

  // Calculate fit scale based on available space
  // Note: We include `story` in deps so this effect re-runs when the main UI becomes visible
  // (initially the component shows "Connecting..." which doesn't have previewAreaRef)
  useLayoutEffect(() => {
    const calculateFitScale = () => {
      if (!previewAreaRef.current) return;

      const padding = 20;
      const availableWidth = previewAreaRef.current.clientWidth - (padding * 2);
      const availableHeight = previewAreaRef.current.clientHeight - (padding * 2);

      // Fit the stage that is ACTUALLY on screen. A device preset replaces the
      // authored stage size, and measuring the authored one instead left a
      // 1280×800 or 768×1024 preset unscaled in a smaller pane — cropped, with
      // the loss landing on the corners where screen HUDs sit and the bottom
      // where the action button sits. "Fit window" looked right only because
      // it happens to be the case where the two sizes agree.
      const vp = previewViewportRef.current;
      const activeWidth = vp ? vp.width : designStageRef.current.width;
      const activeHeight = vp ? vp.height : designStageRef.current.height;

      const scaleX = availableWidth / activeWidth;
      const scaleY = availableHeight / activeHeight;
      // Allow scaling up to fill available space (max 2x to avoid excessive pixelation)
      const newFitScale = Math.min(scaleX, scaleY, 2);

      console.log(`[PreviewWindow] Available: ${availableWidth}x${availableHeight}, fitScale: ${newFitScale.toFixed(3)}`);
      setFitScale(newFitScale);

      if (isAutoFit) {
        setScale(newFitScale);
      }
    };

    // Use requestAnimationFrame to ensure DOM is ready
    const rafId = requestAnimationFrame(calculateFitScale);

    const resizeObserver = new ResizeObserver(calculateFitScale);
    if (previewAreaRef.current) {
      resizeObserver.observe(previewAreaRef.current);
    }

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, [isAutoFit, story, previewViewport, designStage]);

  // Initialize renderer
  useEffect(() => {
    if (!containerRef.current || !story || !previewData) return;

    if (!rendererRef.current) {
      const reactRenderer = new ReactRenderer({
        container: containerRef.current,
        width: designStageRef.current.width,
        height: designStageRef.current.height,
      });
      // Dev-only hook so automated checks can read the live renderer (theme, state).
      if (import.meta.env.DEV) (window as any).__previewRenderer = reactRenderer;
      reactRenderer.subscribeToPaintedStage((mode) => setPaintedStage(mode));

      // Keep the renderer's own fit scaling on. PreviewWindow scales the
      // whole stage box (zoom); the renderer fits a fixed canvas into that
      // box. Without a device preset the box is the canvas size (scale 1);
      // with one, a fixed project letterboxes into the preset like the
      // exported player, instead of being drawn at full size and cropped.

      // Set up asset resolver - uses ref so it always accesses latest assets
      reactRenderer.setAssetResolver((assetId: string) => {
        const asset = previewDataRef.current?.assets?.find(a => a.id === assetId);
        return asset ? asset.url : undefined;
      });

      // Phase 3.3 — variants resolver. Pair each variant entry with
      // the target asset's URL so the renderer can hand SpatialFlowView
      // a self-contained list (no further asset-table reads at render
      // time). Returns undefined when the base has no variants — the
      // renderer treats that as "no variant override".
      (reactRenderer as any).setAssetVariantsResolver?.((assetId: string) => {
        const all = previewDataRef.current?.assets;
        if (!all) return undefined;
        const base = all.find(a => a.id === assetId) as any;
        const vs = base?.variants as
          | ReadonlyArray<{ assetId: string; orientation?: 'portrait' | 'landscape'; deviceClass?: 'phone' | 'tablet' | 'desktop' }>
          | undefined;
        if (!vs || vs.length === 0) return undefined;
        const out: Array<{ assetId: string; orientation?: 'portrait' | 'landscape'; deviceClass?: 'phone' | 'tablet' | 'desktop'; url: string }> = [];
        for (const v of vs) {
          const tgt = all.find(a => a.id === v.assetId);
          if (tgt) out.push({ ...v, url: tgt.url });
        }
        return out;
      });

      // Set up portrait resolver for speaker portraits in dialog
      reactRenderer.setCharacterPortraitResolver((speakerName: string, stateId?: string) => {
        const pd = previewDataRef.current;
        if (!pd?.characters?.length) return undefined;
        // The character as it looks now (active variant merged in), found by
        // its base or its current name — '@role' speakers arrive resolved.
        const ctx = engineRef.current?.getContext() as any;
        const ch: any = findSpeakerCharacter(speakerName, pd.characters as any[], ctx?.getMergedCharacter ? (id: string) => ctx.getMergedCharacter(id) : undefined);
        // A dialog line put the speaker in another state: show that state's picture.
        if (stateId) {
          const st = (ch?.states || []).find((x: any) => x.id === stateId);
          const stAsset = st?.visual?.assetId ? (pd.assets || []).find((a: any) => a.id === st.visual.assetId) : undefined;
          const stUrl = stAsset?.url || (st?.visual?.image && !st.visual.image.startsWith('blob:') ? st.visual.image : undefined);
          if (stUrl) return stUrl;
        }
        if (!ch?.portrait) return resolvePortraitUrl(speakerName, pd.characters, pd.assets || []);
        if (ch.portrait.assetId) {
          const asset = (pd.assets || []).find((a: any) => a.id === ch.portrait.assetId);
          if (asset?.url) return asset.url;
        }
        return ch.portrait.image;
      });

      // Speaker name colors: each character's Theme Color, when the project
      // turns that on (Speaker Display → "Use each character's Theme Color").
      reactRenderer.setSpeakerColorResolver((speakerName: string) => {
        const pd = previewDataRef.current;
        if (!pd?.characters?.length) return undefined;
        const ctx = engineRef.current?.getContext() as any;
        const ch: any = findSpeakerCharacter(speakerName, pd.characters as any[], ctx?.getMergedCharacter ? (id: string) => ctx.getMergedCharacter(id) : undefined);
        return typeof ch?.color === 'string' && ch.color ? ch.color : undefined;
      });

      // Who is speaking, as the character id a character on the stage records
      // (Speaker Display → "Dim characters who aren't speaking").
      reactRenderer.setSpeakerCharacterResolver((speakerName: string) => {
        const pd = previewDataRef.current;
        const ctx = engineRef.current?.getContext() as any;
        return findSpeakerCharacterId(speakerName, (pd?.characters ?? []) as any[], ctx?.getMergedCharacter ? (id: string) => ctx.getMergedCharacter(id) : undefined);
      });
      // The player's character: speech bubbles show the player's Dialog Tree
      // replies, and inner voices' thoughts, at them.
      reactRenderer.setPlayerCharacterResolver(() =>
        ((previewDataRef.current?.characters ?? []) as any[]).find((c) => c?.role === 'player')?.id);

      // Set up sound blob resolver for beat sounds
      // This fetches audio from URLs and converts to blobs for the audio manager
      // Uses ref so it always accesses latest assets
      reactRenderer.setSoundBlobResolver(async (assetIdOrUrl: string): Promise<Blob | null> => {
        try {
          // First try to find asset by ID
          const asset = previewDataRef.current?.assets?.find(a => a.id === assetIdOrUrl);
          const url = asset?.url || assetIdOrUrl;

          if (!url || (!url.startsWith('http') && !url.startsWith('blob:') && !url.startsWith('data:'))) {
            console.warn('[PreviewWindow] Invalid sound URL:', url);
            return null;
          }

          const response = await fetch(url);
          if (!response.ok) {
            console.warn('[PreviewWindow] Failed to fetch sound:', url);
            return null;
          }

          return await response.blob();
        } catch (error) {
          console.warn('[PreviewWindow] Error loading sound:', error);
          return null;
        }
      });
      console.log('[PreviewWindow] Sound blob resolver set up');

      // HUD overlay configs must be (re)attached HERE, alongside the
      // resolvers: the renderer instance is recreated at story start, and
      // the config set at previewData-receipt time dies with the old
      // instance — enabled HUDs silently never rendered on a fresh window.
      const hudOverlays = previewDataRef.current?.settings?.hudOverlays;
      if (hudOverlays?.timerHud) {
        (reactRenderer as any).setTimerHudConfig?.(hudOverlays.timerHud);
      }
      if (hudOverlays?.countdownMeter) {
        (reactRenderer as any).setCountdownMeterConfig?.(hudOverlays.countdownMeter);
      }
      (reactRenderer as any).setShowHudsOnTitleScreen?.(!!(hudOverlays as any)?.showOnTitleScreen);
      if (hudOverlays) {
        console.log('[PreviewWindow] HUD overlay configs attached to renderer');
      }

      // Reserve right space in the chat input bar if any character docks an
      // inventory/meter frame bottom-right (else Send hides behind it).
      const chars0 = previewDataRef.current?.characters || [];
      const hasBottomRight = chars0.some((c: any) =>
        (c?.inventoryFrame?.dockMode === 'screen' && String(c.inventoryFrame.screenPosition || '').includes('bottom-right') && (c.inventory || []).length > 0) ||
        (c?.meterFrame?.dockMode === 'screen' && String(c.meterFrame.screenPosition || '').includes('bottom-right') && (c.counters || []).some((k: any) => k.visible)));
      (reactRenderer as any).setChatInputRightInset?.(hasBottomRight ? 220 : 0);

      // Device-size preset → flow views size against the emulated frame
      // instead of the window (see viewportOverride in ReactRenderer).
      (reactRenderer as any).setViewportOverride?.(
        previewViewportRef.current
          ? { width: previewViewportRef.current.width, height: previewViewportRef.current.height }
          : undefined
      );

      // Set up character resolver - uses ref so it always accesses latest data
      (reactRenderer as any).setCharacterResolver((characterId: string, stateId?: string) => {
          const pd = previewDataRef.current;
          const character = pd?.characters?.find(c => c.id === characterId);
          if (!character) return undefined;

          const resolveImage = (visual: { assetId?: string; image?: string } | undefined): string | undefined => {
            if (!visual) return undefined;
            if (visual.assetId && pd?.assets) {
              const asset = pd.assets.find(a => a.id === visual.assetId);
              if (asset?.url) return asset.url;
            }
            if (visual.image && !visual.image.startsWith('blob:')) return visual.image;
            return undefined;
          };

          if (stateId) {
            const state = character.states.find(s => s.id === stateId);
            const resolved = resolveImage(state?.visual);
            if (resolved) return resolved;
          }

          const defaultState = character.states.find(s => s.id === character.defaultState);
          const resolvedDefault = resolveImage(defaultState?.visual);
          if (resolvedDefault) return resolvedDefault;

          // Fall back to character's default image (static) or spriteSheet (sprite)
          if (character.visual.type === 'sprite' && character.visual.spriteSheet?.url) {
            // For sprite characters, return the spriteSheet URL
            // Note: This returns the full spritesheet; frame extraction happens in renderer
            console.log(`[PreviewWindow] Resolved sprite character ${character.name} → spriteSheet URL`);
            return character.visual.spriteSheet.url;
          }

          return resolveImage({ assetId: character.visual.defaultAssetId, image: character.visual.defaultImage });
        });

      // Set up counter resolver - uses ref for latest data
      (reactRenderer as any).setCounterResolver?.((counterName: string) => {
        // Find the owning character too, not just the definition: a bound
        // counter is projected from that character's affect state, and the
        // story-global counter store has no value for it at all.
        const owner = previewDataRef.current?.characters
          ?.find(c => (c.counters || []).some(k => k.name === counterName));
        const counterDef = owner?.counters?.find(k => k.name === counterName);
        if (!counterDef) {
          return { value: countersRef.current[counterName] ?? 0, min: 0, max: 100 };
        }
        const data = toMeterCounterData(
          counterDef as any,
          owner!.id,
          engineRef.current?.getContext() as any,
          charCountersRef.current[owner!.id] ?? charCountersRef.current[(owner as any).name] ?? {},
          (n: string) => countersRef.current[n],
        );
        return { value: data.value, min: data.min, max: data.max, bands: data.bands };
      });

      // Set up character meter frame resolver for HUD overlays
      // Uses ref so it always accesses latest data (for folder-based projects where data arrives later)
      (reactRenderer as any).setCharacterMeterFrameResolver?.((characterId: string) => {
        const pd = previewDataRef.current;
        const character = pd?.characters?.find(c => c.id === characterId);
        const resolvedFrame = resolveMeterFrame(character as any);
        if (!character || !resolvedFrame) {
          return null;
        }
        // Screen-docked frames are rendered by the top-level HUD overlay
        // (mode-independent); this resolver only feeds the
        // character-anchored variant inside PositionedBeatView.
        if ((resolvedFrame as any).dockMode === 'screen') {
          return null;
        }

        // Filter to visible counters
        const visibleCounters = (character.counters || []).filter(c => c.visible);
        if (visibleCounters.length === 0) {
          return null;
        }

        // Build counter data with current values
        const scoped = charCountersRef.current[character.id] ?? charCountersRef.current[(character as any).name] ?? {};
        const counters = visibleCounters.map(counter =>
          toMeterCounterData(
            counter as any,
            character.id,
            engineRef.current?.getContext() as any,
            scoped,
            (n: string) => countersRef.current[n],
          ),
        );

        return {
          counters,
          config: resolvedFrame,
          characterName: character.displayName || character.name,
          characterColor: (character as any).color,
        };
      });
      console.log('[PreviewWindow] Character meter frame resolver set up');

      // Set up character inventory resolver for HUD overlays
      // Uses ref so it always accesses latest data (for folder-based projects where data arrives later)
      (reactRenderer as any).setCharacterInventoryResolver?.((characterId: string) => {
        const pd = previewDataRef.current;
        const character = pd?.characters?.find(c => c.id === characterId);
        if (!character || !character.inventoryFrame) {
          return null;
        }
        // Screen-docked inventories are drawn by the screen HUD layer; a
        // second copy here sat on top of it, so folding took two clicks.
        if ((character.inventoryFrame as any).dockMode === 'screen') {
          return null;
        }

        // Get current inventory from runtime context
        const ctx = engineRef.current?.getContext();
        if (!ctx) {
          return null;
        }

        // What the character carries now (the player's character includes
        // the global player inventory) — core, shared with the players.
        const runtimeInventory = ctx.getCharacterInventoryEntries(character.id);

        if (runtimeInventory.length === 0) {
          return null;
        }

        // Shared with the exported web player — ONE implementation of
        // "runtime pickup → HUD item" (icons + translated labels from the
        // granting pickProp beat; authored character items win).
        const harvest = harvestPickPropData(
          story ? story.getAllBeats() : [],
          (assetId: string) => pd?.assets?.find(a => a.id === assetId)?.url,
        );
        const itemData = buildRuntimeInventoryItems(
          runtimeInventory,
          resolveItemDefinitionIcons(itemCatalogFor(character, pd?.characters || [], (pd?.settings as any)?.items), (assetId: string) => pd?.assets?.find(a => a.id === assetId)?.url),
          harvest,
        );

        return {
          items: itemData,
          config: character.inventoryFrame,
        };
      });
      console.log('[PreviewWindow] Character inventory resolver set up');

      // Mood-frame resolver — when a character has `moodFrame.enabled`, the
      // renderer mounts a compact 2D mood pad next to (or fixed near) them.
      // Looks up live mood from the StoryContext on each render so the dot
      // tracks runtime updates.
      (reactRenderer as any).setCharacterMoodFrameResolver?.((characterId: string) => {
        const pd = previewDataRef.current;
        const character = pd?.characters?.find((c) => c.id === characterId);
        if (!character || !(character as any).moodFrame || !(character as any).moodFrame.enabled) {
          return null;
        }
        // A screen-docked one is drawn by the screen HUD layer, like meters
        // and inventories; drawn here too, a character on the stage had two.
        if ((character as any).moodFrame.dockMode === 'screen') return null;
        const ctx = engineRef.current?.getContext();
        if (!ctx) return null;
        // Hidden until the player has met the character and their variant
        // is settled (core isCharacterHudRevealed).
        if (!(ctx as any).isCharacterHudRevealed?.(character.id)) return null;
        const mood = ctx.getCharacterMood(characterId);
        const merged: any = (ctx as any).getMergedCharacter?.(characterId) || character;
        const portraitAsset = merged.portrait?.assetId
          ? pd?.assets?.find((a: any) => a.id === merged.portrait.assetId)
          : undefined;
        return {
          valence: mood.valence,
          arousal: mood.arousal,
          config: (character as any).moodFrame,
          palette: pd?.emotionPalette,
          characterName: merged.displayName || merged.name || characterId,
          characterPortraitUrl: portraitAsset?.url || merged.portrait?.image,
          characterColor: merged.color,
        };
      });
      console.log('[PreviewWindow] Character mood frame resolver set up');

      // Set up sprite data resolver for character spritesheets
      // Uses ref so it always accesses latest data (for folder-based projects where data arrives later)
      (reactRenderer as any).setSpriteDataResolver?.((characterId: string) => {
        const pd = previewDataRef.current;
        const character = pd?.characters?.find(c => c.id === characterId);
        if (!character || character.visual.type !== 'sprite' || !character.visual.spriteSheet) {
          return null;
        }

        const sheet = character.visual.spriteSheet;
        return {
          frameWidth: sheet.frameWidth,
          frameHeight: sheet.frameHeight,
          imageWidth: sheet.imageWidth,
          defaultFrame: 0,
          animations: sheet.animations?.map(a => ({
            name: a.name,
            frames: a.frames,
            frameDuration: a.frameDuration,
            loop: a.loop,
          })),
          activeAnimation: undefined,
        };
      });
      console.log('[PreviewWindow] Sprite data resolver set up');

      // Initialize TTS service — restore saved provider or fall back to Web Speech
      const ttsService = getTTSService();
      if (ttsService.getAvailableProviders().length === 0) {
        const savedTTS = getSavedTTSConfig();
        let provider;

        if (savedTTS?.providerType === 'openai' && savedTTS.apiKey) {
          provider = new OpenAITTSProvider();
        } else if (savedTTS?.providerType === 'elevenlabs' && savedTTS.apiKey) {
          provider = new ElevenLabsProvider();
        } else if (savedTTS?.providerType === 'custom' && savedTTS.baseUrl) {
          provider = new CustomTTSProvider();
        } else if (savedTTS?.providerType === 'local' && savedTTS.baseUrl) {
          provider = new LocalTTSProvider();
        } else {
          provider = new WebSpeechProvider();
        }

        const configType = savedTTS?.providerType && provider.name !== 'Web Speech'
          ? savedTTS.providerType : 'web-speech';
        provider.configure({
          provider: configType,
          apiKey: savedTTS?.apiKey,
          model: savedTTS?.model,
          baseUrl: savedTTS?.baseUrl,
          defaultVoiceId: savedTTS?.defaultVoiceId,
          localPreset: savedTTS?.localPreset,
        });
        ttsService.registerProvider(provider);
        ttsService.setProvider(provider.name);

        if (savedTTS?.defaultVoiceId) {
          ttsService.setDefaultVoiceConfig({ voiceId: savedTTS.defaultVoiceId });
        }

        console.log(`[PreviewWindow] TTS initialized with ${provider.name}`);
      }
      ttsService.setEnabled(ttsEnabled);

      // Wire TTS callbacks to renderer
      // Determine the player character's speaker key (their displayName, or 'Interactor' fallback)
      const playerChar = previewData.characters?.find(c => c.role === 'player');
      const playerSpeakerKey = playerChar ? (playerChar.displayName || playerChar.name) : 'Interactor';

      // Story setting (Project Settings → Sound): speak choice questions and
      // input prompts too. Default on — exported players always did.
      getTTSService().setReadPrompts((previewData?.settings as any)?.tts?.readPrompts !== false);
      reactRenderer.setTTSSpeakCallback((text, speaker, isPrompt, segments) => {
        const svc = getTTSService();
        console.log(`[PreviewWindow] TTS callback fired: speaker="${speaker}", isPrompt=${isPrompt}, enabled=${svc.isEnabled()}, text="${text.substring(0, 50)}..."`);
        if (!svc.isEnabled()) return;
        // Player character is silent by default — skip TTS unless a voice is explicitly assigned
        if ((speaker === playerSpeakerKey || speaker === 'Interactor') && !svc.getSpeakerVoice(playerSpeakerKey)?.voiceId) {
          console.log(`[PreviewWindow] Skipping TTS for player character "${speaker}" (no voice assigned)`);
          return;
        }
        if (isPrompt) {
          svc.speakPrompt(text, speaker);
        } else if (segments && segments.length > 0) {
          // Narration by the Narrator, quoted speech by the character.
          svc.speakSegments(segments, text, speaker);
        } else {
          svc.speak(text, speaker);
        }
      });
      reactRenderer.setTTSStopCallback(() => getTTSService().stop());

      // The name above a line follows the translation: a line's speaker is
      // written as in the source language ("Ingrid") and stays a key, while
      // the character is "Kapitänin Ingrid" in German. The story being played
      // is the translated one, so its characters carry the translated names.
      {
        const lang = previewData.activeLanguage;
        const chars = previewData.characters ?? [];
        reactRenderer.setSpeakerNameResolver((speaker: string) => {
          const playing = (engineRef.current?.getContext() as any)?.getStory?.()?.getCharacters?.();
          const label = speakerLabel(speaker, playing);
          if (label !== speaker || !lang) return label;
          // Older projects keep a translated name on the character itself.
          const lowerSpeaker = speaker.toLowerCase();
          const char = chars.find(
            (c: any) => c.displayName?.toLowerCase() === lowerSpeaker || c.name?.toLowerCase() === lowerSpeaker
          );
          return char?.translations?.[lang]?.displayName || speaker;
        });
      }

      // Speak clicked choice text with player character voice when enabled
      reactRenderer.setTTSChoiceSpeakCallback((text: string) => {
        const svc = getTTSService();
        if (!svc.isEnabled()) return;
        const voice = svc.getSpeakerVoice(playerSpeakerKey);
        if (!voice?.voiceId) return;
        console.log(`[PreviewWindow] Speaking choice text as player character: "${text.substring(0, 50)}..."`);
        svc.speak(text, playerSpeakerKey);
      });

      // Initialize STT service — restore saved provider or fall back to Web Speech
      const sttService = getSTTService();
      if (sttService.getAvailableProviders().length === 0) {
        const savedSTT = getSavedSTTConfig();
        let sttProvider;

        if (savedSTT?.providerType === 'whisper-cpp' && savedSTT.baseUrl) {
          sttProvider = new WhisperCppSTTProvider();
        } else if (savedSTT?.providerType === 'vosk' && savedSTT.baseUrl) {
          sttProvider = new VoskSTTProvider();
        } else if (savedSTT?.providerType === 'whisper' && savedSTT.apiKey) {
          sttProvider = new WhisperSTTProvider();
        } else if (savedSTT?.providerType === 'local' && savedSTT.baseUrl) {
          sttProvider = new LocalSTTProvider();
        } else if (window.SpeechRecognition || (window as any).webkitSpeechRecognition) {
          sttProvider = new WebSpeechSTTProvider();
        }

        if (sttProvider) {
          sttProvider.configure({
            provider: savedSTT?.providerType || 'web-speech',
            apiKey: savedSTT?.apiKey,
            model: savedSTT?.model,
            baseUrl: savedSTT?.baseUrl,
            language: savedSTT?.language,
          });
          sttService.registerProvider(sttProvider);
          sttService.setProvider(sttProvider.name);
          console.log(`[PreviewWindow] STT initialized with ${sttProvider.name}`);
        }
      }
      sttService.setEnabled(sttEnabled);

      // Pass STT and TTS services to renderer state so AIConversationBeat can coordinate them
      reactRenderer.setState('sttService', sttService);
      reactRenderer.setState('ttsService', getTTSService());

      // v0.9.48+ — mockMode: true so XR beats hit MockSensorService
      // (PreviewWindow runs on desktop with no real GPS / device-orientation
      // hardware). Authors drive simulated readings via MockSensorPanel.
      const engine = new StoryEngine(reactRenderer as any, { mockMode: true });
      rendererRef.current = reactRenderer;
      engineRef.current = engine;
      // A link to a beat that doesn't exist: the run ends on the beat that
      // took it, and the notice names the missing beat.
      engine.on('deadEnd', (info: { beatId: string; missingBeatId?: string }) => {
        missingLinkRef.current = info.missingBeatId ? { beatId: info.beatId, missingBeatId: info.missingBeatId } : null;
      });

      // playSound Effect bridge: core emits the signal, the renderer owns
      // the audio pipeline (preset/asset/URL resolution + mute state).
      engine.getContext().on('playSound', ({ sound, volume }: { sound: string; volume?: number }) => {
        void (reactRenderer as any).playEffectSound?.(sound, volume);
      });
      // setVolume effect: fade the music (or everything) on the audio engine.
      engine.getContext().on('setVolume', ({ target, volume, fadeMs }: { target: 'music' | 'all'; volume: number; fadeMs: number }) => {
        getAudioManager().setVolumeLevel(target, volume, fadeMs);
      });

      // Push the SensorService into renderer state right after engine
      // construction so spatial sounds, the GPS beat's renderMap, and
      // anything else that needs sensor access can read from
      // renderer.getState('sensorService') uniformly. Same pattern as
      // ttsService / sttService above.
      const sensorSvc = engine.getContext().getSensorService();
      reactRenderer.setState('sensorService', sensorSvc);

      // Seed MockSensorService from project's LocationSettings.mockLocation
      // so the map opens with the player marker at the configured location
      // instead of defaulting to the target position. StoryContext can't do
      // this itself — globalSettings live on previewData, not on the Story
      // object passed to the engine.
      const mockLoc = (previewData?.settings as any)?.location?.mockLocation;
      if (mockLoc && typeof mockLoc.lat === 'number' && typeof mockLoc.lng === 'number'
          && typeof (sensorSvc as any).setMockLocation === 'function') {
        (sensorSvc as any).setMockLocation({
          lat: mockLoc.lat,
          lng: mockLoc.lng,
          accuracy: 5,
          timestamp: Date.now(),
        });
        console.log('[PreviewWindow] seeded MockSensorService from settings:', mockLoc);
      }
    }

    // Set TTS language from translation settings
    {
      const ttsLang = previewData.activeLanguage || previewData.settings?.translation?.sourceLanguage || 'en';
      getTTSService().setLanguage(ttsLang);
      // Also set STT language
      getSTTService().setLanguage(ttsLang);
    }

    // In a translation, speakers go by their translated names; their voices
    // are kept under the original ones.
    getTTSService().setSpeakerAliases(previewData.speakerAliases);
    // The language the story is played in, for the microphone in AI
    // Conversation (ReactRenderer.renderConversationInput).
    {
      const sourceLang = previewData.settings?.translation?.sourceLanguage || 'en';
      rendererRef.current?.setState('playLanguage', {
        code: previewData.activeLanguage || sourceLang,
        translated: !!previewData.activeLanguage && previewData.activeLanguage !== sourceLang,
      });
    }

    // Apply persisted speaker voices from global settings (provider-scoped)
    {
      const allVoices = previewData.settings?.tts?.speakerVoices as Record<string, Record<string, string>> | undefined;
      const providerKey = getSavedTTSConfig()?.providerType || previewData.settings?.tts?.providerType || 'web-speech';
      // Under every name of the character: a line may name them by their internal name.
      const persistedVoices = voicesUnderAllNames(allVoices?.[providerKey], speakerNameGroups(previewData.characters));
      if (persistedVoices && Object.keys(persistedVoices).length > 0) {
        const ttsService = getTTSService();
        for (const [speaker, voiceId] of Object.entries(persistedVoices)) {
          if (voiceId) {
            ttsService.setSpeakerVoice(speaker, { voiceId });
          }
        }
        console.log('[PreviewWindow] Applied persisted speaker voices for', providerKey + ':', Object.keys(persistedVoices).length);
      }
      // Speakers nobody chose a voice for get one of their own (the same
      // ones the TTS menu shows and an export carries), then the story's
      // voices are known: get them ready before the first line (OpenAI's
      // Realtime reader opens its sessions; a no-op elsewhere, and while
      // "Read text aloud" is off).
      const ttsService = getTTSService();
      const provider = ttsService.getActiveProvider();
      if (autoVoicesApply(providerKey) && provider && previewData.speakers?.length) {
        const speakers = previewData.speakers;
        const playerChar = previewData.characters?.find((c) => c.role === 'player');
        void provider.getVoices().then((voices) => {
          const auto = autoSpeakerVoices({
            speakers,
            assigned: persistedVoices,
            voices: voices.map((v) => ({ id: v.id, gender: v.gender })),
            defaultVoiceId: getSavedTTSConfig()?.defaultVoiceId,
            playerKeys: playerChar ? [playerChar.displayName, playerChar.name].filter(Boolean) as string[] : [],
            genders: speakerGenders(previewData.characters, speakers),
            sameSpeaker: speakerNameGroups(previewData.characters),
          });
          for (const [speaker, voiceId] of Object.entries(auto)) ttsService.setSpeakerVoice(speaker, { voiceId });
        }).catch(() => { /* the default voice reads */ }).finally(() => ttsService.warmUp());
      } else {
        ttsService.warmUp();
      }
    }

    // Set up AI service for AI-powered beats (update on every previewData change)
    if (rendererRef.current) {
      let aiServiceAdapter = createAIServiceAdapter();
      if (aiServiceAdapter) {
        if (previewData.activeLanguage) {
          const sourceLanguage = previewData.settings?.translation?.sourceLanguage || 'en';
          aiServiceAdapter = createLanguageAwareAdapter(aiServiceAdapter, previewData.activeLanguage, sourceLanguage);
          console.log('[PreviewWindow] AI service adapter wrapped with language directives:', previewData.activeLanguage);
        }
        rendererRef.current.setState('aiService', aiServiceAdapter);
        console.log('[PreviewWindow] AI service adapter configured for runtime AI beats');
      } else {
        console.log('[PreviewWindow] No AI configuration found - AI beats will show fallback messages');
      }

      // Set up story context for AI beats to use
      // This provides story metadata and character info for better AI responses
      const storyContext = {
        title: previewData.storyData?.title || 'Untitled Story',
        author: previewData.storyData?.author || 'Unknown',
        characters: previewData.characters?.map(c => ({
          id: c.id,
          name: c.name,
          role: c.role,
          description: c.description || '',
        })) || [],
      };
      rendererRef.current.setState('storyContext', storyContext);
      console.log('[PreviewWindow] Story context set for AI beats:', {
        title: storyContext.title,
        characterCount: storyContext.characters.length,
      });

      // Pre-translate loading messages and wrap renderLoading for language-aware display
      if (!previewData.activeLanguage) {
        // Source-language preview — clear any UI-string translations left
        // over from a previous language session in this window.
        setUIStrings(null);
        loadingTranslationsRef.current = new Map();
      }
      // Staged translations first: a language staged via the translation UI
      // carries the uiStrings catalog in its resource, so the renderer chrome
      // (Inventory title, placeholders, default buttons) translates WITHOUT
      // an AI provider. The AI path below remains the fallback for languages
      // with nothing staged.
      const stagedUi = previewData.activeLanguage ? previewData.uiStrings : null;
      if (stagedUi && Object.keys(stagedUi).length > 0) {
        setUIStrings(stagedUi as any);
        loadingTranslationsRef.current = buildLoadingTranslationMap();
        console.log(`[PreviewWindow] UI strings installed from staged translation (${Object.keys(stagedUi).length} entries)`);
      }
      if (previewData.activeLanguage && aiServiceAdapter && !stagedUi) {
        // Use the raw (unwrapped) adapter for translating UI strings — the language directive
        // would interfere since we're explicitly asking for a specific target language
        const rawAdapter = createAIServiceAdapter();
        if (rawAdapter) {
          preTranslateUIStrings(rawAdapter, previewData.activeLanguage)
            .then(({ byEnglish, byKey }) => {
              loadingTranslationsRef.current = byEnglish;
              // Renderer chrome (input placeholders, HUD titles, image
              // picker, default buttons) reads uiString() live.
              setUIStrings(byKey);
              console.log(`[PreviewWindow] UI-string translations ready (${byEnglish.size} entries)`);
            });
        }
      }

      if (previewData.activeLanguage) {
        // Wrap renderer methods to substitute translated messages and UI strings
        const renderer = rendererRef.current;
        const t = loadingTranslationsRef;

        const originalRenderLoading = renderer.renderLoading.bind(renderer);
        renderer.renderLoading = (message: string, options?: { subMessage?: string; spinnerType?: 'spinner' | 'dots' | 'pulse' }) => {
          const translatedMsg = translateLoadingMessage(message, t.current);
          const translatedSub = options?.subMessage
            ? translateLoadingMessage(options.subMessage, t.current)
            : options?.subMessage;
          originalRenderLoading(translatedMsg, { ...options, subMessage: translatedSub });
        };

        // Wrap renderAISummary to translate button texts
        if (renderer.renderAISummary) {
          const originalRenderAISummary = renderer.renderAISummary.bind(renderer);
          renderer.renderAISummary = (data: any, locations?: any) => {
            return originalRenderAISummary({
              ...data,
              restartText: translateLoadingMessage(data.restartText || 'Play Again', t.current),
              creditsText: translateLoadingMessage(data.creditsText || 'Credits', t.current),
              title: translateLoadingMessage(data.title || '', t.current) || data.title,
            }, locations);
          };
        }

        // Wrap renderEndScreen to translate button texts (via renderer state)
        const originalRenderEndScreen = renderer.renderEndScreen.bind(renderer);
        renderer.renderEndScreen = (message: string, showRestart: boolean, showCredits: boolean, locations?: any) => {
          // EndScreen reads restartText/creditsText from renderer state
          const currentRestart = renderer.getState('restartText') as string;
          const currentCredits = renderer.getState('creditsText') as string;
          if (currentRestart) renderer.setState('restartText', translateLoadingMessage(currentRestart, t.current));
          if (currentCredits) renderer.setState('creditsText', translateLoadingMessage(currentCredits, t.current));
          return originalRenderEndScreen(message, showRestart, showCredits, locations);
        };

        console.log('[PreviewWindow] Renderer methods wrapped for language-aware display');
      }
    }

    // Apply theme
    if (previewData.settings && rendererRef.current) {
      const baseTheme = convertGlobalSettingsToTheme(previewData.settings);
      const theme = animationEnabled ? baseTheme : {
        ...baseTheme,
        textEffects: { ...baseTheme.textEffects, animation: 'none' as const },
      };

      const themeWithAssets = {
        ...theme,
        textboxFrameUrl: previewData.themeAssets?.textboxFrame,
        buttonNormalUrl: previewData.themeAssets?.buttonNormal,
        buttonHoverUrl: previewData.themeAssets?.buttonHover,
        buttonLayout: previewData.themeAssets?.buttonLayout,
      };

      (rendererRef.current as any).setTheme?.(themeWithAssets);

      // Set layout theme for DialogTreeBeat to use
      // This ensures preview uses the same layout calculations as the visual editor
      const settings = previewData.settings;
      rendererRef.current.setState('layoutTheme', {
        fontSize: settings?.fonts?.textFontSize || 16,
        fontFamily: settings?.fonts?.textFont || 'Arial',
        padding: settings?.textbox?.padding || 20,
        maxTextWidthRatio: 0.8,
        maxButtonWidthRatio: 0.6,
        textButtonGap: 20,
        buttonGap: 16,
        startY: 50,
      });

      // Set stage size for DialogTreeBeat to use
      // This ensures preview uses the same stage dimensions as the visual editor
      rendererRef.current.setStageDimensions(designStage.width, designStage.height);
      rendererRef.current.setState('stageSize', { width: designStage.width, height: designStage.height });

      // Set HUD overlay configs from global settings
      const hudOverlays = settings?.hudOverlays;
      if (hudOverlays?.timerHud) {
        (rendererRef.current as any).setTimerHudConfig?.(hudOverlays.timerHud);
      }
      if (hudOverlays?.countdownMeter) {
        (rendererRef.current as any).setCountdownMeterConfig?.(hudOverlays.countdownMeter);
      }
      (rendererRef.current as any).setShowHudsOnTitleScreen?.(!!(hudOverlays as any)?.showOnTitleScreen);

      // Initialize fictional time from global settings
      if (hudOverlays?.fictionalTime?.enabled) {
        const ftConfig = hudOverlays.fictionalTime;
        // We need the context to set fictional time - it's done after loadStory below
        // Store config reference for use in startPreview
        (rendererRef.current as any)._fictionalTimeConfig = ftConfig;
      }
    }

    // Update TTS language on every previewData change (e.g., language switch)
    // This runs outside the renderer init block so it applies even when the
    // renderer already exists
    {
      const ttsLang = previewData.activeLanguage || previewData.settings?.translation?.sourceLanguage || 'en';
      getTTSService().setLanguage(ttsLang);
    }

    return () => {
      if (engineRef.current) {
        engineRef.current.stop();
      }
    };
  }, [story, previewData, animationEnabled]);

  // Start preview (startPaused = true means pause after showing the first beat)
  // overridePreset allows passing a preset directly (bypasses React state timing issues)
  const startPreview = useCallback(async (overrideBeatId?: string, startPaused: boolean = true, overridePreset?: StatePreset | null) => {
    if (!engineRef.current || !rendererRef.current || !story || !previewData) {
      // Previously a SILENT early-return — clicking "Click to preview…"
      // did nothing when an init race left the engine unready. Name the
      // missing piece so the author sees why instead of a dead click.
      const missing = [
        !engineRef.current && 'engine',
        !rendererRef.current && 'renderer',
        !story && 'story',
        !previewData && 'preview data',
      ].filter(Boolean).join(', ');
      console.error('[PreviewWindow] startPreview blocked — not ready:', missing);
      setStartBlockedReason(
        `Preview isn't ready yet (${missing} still initializing). Wait a moment and click again — if this persists, close and reopen the preview window.`
      );
      return;
    }
    setStartBlockedReason(null);
    setEndedNotice(null);
    missingLinkRef.current = null;
    stopRequestedRef.current = false;
    // A Restart starts a new run while the old one is still waiting inside a
    // beat; when the old one returns, its clean-up must not touch this one.
    const myRun = ++previewRunRef.current;

    try {
      // Stop any previous run and clear renderer
      if (engineRef.current) {
        engineRef.current.stop();
      }
      rendererRef.current.clear();
      setIsRunning(true);

      // Initialize beat locations. Pass the project's resolved layout
      // mode so dual-mode beats (dialogTree) get a fixed bake in fixed
      // projects and stay empty (→ spatial path) in responsive ones.
      const allBeats = story.getAllBeats();
      const projectLayoutMode = resolveLayoutMode(previewData?.settings, allBeats);
      initializeBeatLocations(allBeats, designStage.width, designStage.height, projectLayoutMode);
      // Surface the resolved project layout mode to the renderer so its
      // routing (slot vs absolute) can treat the project flag as
      // authoritative for slot/spatial beats — leftover baked locations
      // from a prior fixed-mode session shouldn't strand the runtime on
      // the absolute path when the author has switched to responsive.
      rendererRef.current?.setState('projectLayoutMode', projectLayoutMode);

      // Merge assets into story environment
      const existingEnvironment = story.getEnvironment() || {};
      const assetNodes = (previewData.assets || []).map(asset => ({
        id: asset.id,
        url: asset.url,
        type: asset.type,
        name: asset.name,
        file: asset.url
      }));

      const nodeMap = new Map<string, any>();
      for (const node of existingEnvironment.nodes || []) {
        if (node.id) nodeMap.set(node.id, { ...node, url: node.url || node.file || node.path });
      }
      for (const node of assetNodes) {
        nodeMap.set(node.id, node);
      }
      story.setEnvironment({ ...existingEnvironment, nodes: Array.from(nodeMap.values()) });

      await engineRef.current.loadStory(story);
      const context = engineRef.current.getContext();

      // Initialize fictional time from global settings
      const ftConfig = (rendererRef.current as any)?._fictionalTimeConfig;
      if (ftConfig?.enabled && ftConfig.initialTime) {
        context.setFictionalTime(ftConfig.initialTime);
        // Set initial formatted text
        if (ftConfig.showInTimerHud) {
          const formatted = context.formatFictionalTime(ftConfig.displayFormat, ftConfig.initialTime);
          (rendererRef.current as any).setFictionalTimeText?.(formatted);
        }
      }

      // Apply selected preset (use override if provided, otherwise use state)
      const presetToApply = overridePreset !== undefined ? overridePreset : selectedPreset;
      if (presetToApply) {
        Object.entries(presetToApply.state.variables).forEach(([key, value]) => context.setVariable(key, value));
        Object.entries(presetToApply.state.counters).forEach(([key, value]) => {
          // Path analysis names another character's counter of a shared name `@Name:counter`.
          const scoped = /^@([^:]+):(.+)$/.exec(key);
          if (scoped) context.setCharacterCounter(scoped[1], scoped[2], value);
          else context.setCounter(key, value);
        });
        // Presets list the player's items (and how many); starting items are
        // already handed out, so only the difference is added.
        const quantities = presetToApply.state.inventoryQuantities ?? {};
        presetToApply.state.inventory.forEach(item => {
          const more = (quantities[item] ?? 1) - context.getInventoryQuantity(item);
          if (more > 0) context.addToInventory(item, more);
        });
        for (const [character, items] of Object.entries(presetToApply.state.characterInventories ?? {})) {
          for (const item of items) if (context.getCharacterInventoryQuantity(character, item) === 0) context.addInventoryItem(character, item);
        }
        presetToApply.state.visitedBeats.forEach(beatId => context.markBeatVisited(beatId));
        // The characters' feelings at this point of the story (path analysis).
        if (presetToApply.state.affect) (context as any).restoreAffectSnapshot?.(presetToApply.state.affect);
        // What was saved on the way (for a Restore Snapshot ahead), and the
        // beats that happened but are no longer remembered.
        (context as any).loadPresetSnapshots?.(presetToApply.state.snapshots, presetToApply.state.forgottenBeats);
        // The start beat itself IS genuinely visited in this run — only the
        // simulated path leading up to it counts as seeded.
        const runStartBeat = overrideBeatId || startBeatId;
        seededBeatsRef.current = new Set(
          presetToApply.state.visitedBeats.filter(id => id !== runStartBeat),
        );
      } else {
        seededBeatsRef.current = new Set();
      }

      // Roles: the editor's "Preview as" fills the roles this run hasn't
      // decided (utils/rolePreview.ts says which), and every holder keeps a
      // note of where it came from for Debug → Roles.
      {
        const ctx = context as any;
        const roles = ctx.getRoles?.() ?? [];
        const runStart = overrideBeatId || startBeatId || undefined;
        const fromBeginning = !runStart || runStart === story.getFirstBeatId();
        const castByStory = new Set<string>(story.getAllBeats().flatMap((b) => beatCastRoles(b)));
        const seeds = rolesToSeedAtStart({
          roles, previewCasting: rolePreviewCastingRef.current, fromBeginning, castByStory,
          alreadyCast: (id) => !!ctx.isRoleCast?.(id),
        });
        const sources: Record<string, { holder: string; source: RoleHolderSource }> = {};
        for (const r of roles) {
          const held = ctx.getRoleHolders?.()[r.id];
          if (held && r.selection === 'random') sources[r.id] = { holder: held, source: 'random' };
        }
        for (const [roleId, characterId] of Object.entries(seeds)) {
          sources[roleId] = { holder: characterId, source: 'preview' };
        }
        roleSourceRef.current = sources;
        for (const [roleId, characterId] of Object.entries(seeds)) ctx.castRole?.(roleId, characterId);
      }

      // Set up beat tracking and debug info updates
      const updateDebugInfo = () => {
        const ctx = engineRef.current?.getContext();
        if (!ctx) return;

        // Get all state info from context (these methods return Records)
        const variables = ctx.getVariables();
        const counters = ctx.getCounters();
        const timers = ctx.getTimers();

        // Replace countersRef with current context state (ensures reset clears old values)
        countersRef.current = { ...counters };
        // Mirror the CHARACTER-scoped counters too — meter frames resolve
        // scoped-first (a character's authored counters seed the scoped
        // store at story start; reading only globals showed 0/stale).
        charCountersRef.current = (ctx as any).getAllCharacterCounters?.() ?? {};

        const visitedBeats = ctx.getVisitedBeats();
        const currentBeatId = ctx.getCurrentBeatId() || null;

        // Include the current beat in the visited list so the flowchart paints
        // it as soon as the player ENTERS it. The engine only records
        // `visitedBeats` at the END of Beat.execute(), which without this
        // augmentation would mean the red trace always lagged one beat behind.
        const paintedBeats = currentBeatId && !visitedBeats.includes(currentBeatId)
          ? [...visitedBeats, currentBeatId]
          : visitedBeats;

        // Scoped counters join the debug list under their documented
        // reference syntax (red.friendly) so owned counters stay visible.
        const displayCounters: Record<string, number> = { ...counters };
        for (const [ownerKey, scopedMap] of Object.entries(charCountersRef.current)) {
          for (const [cName, cVal] of Object.entries(scopedMap)) {
            displayCounters[`${ownerKey}.${cName}`] = cVal;
          }
        }

        const characters = (previewDataRef.current?.characters || []).map((c: any) => {
          const variants = (c.variants || []).filter((v: any) => v?.id).map((v: any) => ({ id: v.id, name: v.name || v.id }));
          const anyCtx = ctx as any;
          const hud = anyCtx.isCharacterHudRevealed?.(c.id)
            ? 'shown' as const
            : ((c as any).hudReveal === 'onVariantChosen' ? 'until a variant is chosen' as const : 'until first appearance' as const);
          return {
            id: c.id,
            code: c.name || c.id,
            variantId: anyCtx.getActiveCharacterVariant?.(c.id),
            variants,
            drawn: c.variantSelectionPolicy === 'random' && !anyCtx.hasExplicitlySetVariant?.(c.id),
            hud,
            hudEmpty: !(c.counters || []).some((k: any) => k?.visible) && !c.inventoryFrame && !c.moodFrame,
          };
        });

        const charName = (id: string) => {
          const c = (previewDataRef.current?.characters || []).find((x: any) => x.id === id) as any;
          return c?.displayName || c?.name || id;
        };
        const roles = ((ctx as any).getRoles?.() ?? []).map((r: any) => ({
          id: r.id,
          name: r.name || r.id,
          holder: (ctx as any).getRoleHolder?.(r.id) ?? null,
          cast: !!(ctx as any).isRoleCast?.(r.id),
          source: (() => {
            const holder = (ctx as any).getRoleHolder?.(r.id);
            const noted = roleSourceRef.current[r.id];
            if (noted && noted.holder === holder) return noted.source;
            return (ctx as any).isRoleCast?.(r.id) ? 'story' : 'default';
          })() as RoleHolderSource | 'default',
          candidates: (r.candidates || []).map((id: string) => ({ id, name: charName(id) })),
        }));

        setDebugInfo({
          visitedBeats,
          seededBeats: Array.from(seededBeatsRef.current),
          variables,
          counters: displayCounters,
          inventory: ctx.getInventoryEntries(),
          timers,
          characters,
          roles,
        });

        // Echo visited-beats + current-beat back to the builder so it can
        // paint the flowchart (we fire on every state change — the opener
        // dedupes). The builder uses `currentBeatId` to draw the active beat
        // more prominently than past-visited beats.
        try {
          const payload = { visitedBeats: paintedBeats, currentBeatId };
          if (window.opener && !window.opener.closed) {
            window.opener.postMessage(
              { type: 'VISITED_BEATS_UPDATE', payload },
              window.location.origin,
            );
          } else if (isElectronRef.current) {
            (window as any).electronAPI?.preview?.sendToMain?.({
              type: 'VISITED_BEATS_UPDATE',
              payload,
            });
          }
        } catch (err) {
          console.warn('[PreviewWindow] Failed to post VISITED_BEATS_UPDATE:', err);
        }

        // Update renderer with visited state for blocking/dimming visited choices
        if (rendererRef.current && 'setVisitedBeats' in rendererRef.current) {
          (rendererRef.current as any).setVisitedBeats(visitedBeats);
        }
        if (rendererRef.current && 'setVisitedChoiceIds' in rendererRef.current) {
          const currentBeatId = ctx.getCurrentBeatId();
          (rendererRef.current as any).setVisitedChoiceIds(
            ctx.getVisitedChoicesForBeat(currentBeatId)
          );
        }

        // Update active timers
        const timerManager = ctx.getTimerManager();
        if (timerManager) {
          const active = timerManager.getActiveTimers?.() || [];
          setActiveTimers(active);
        }
      };

      // Clean up previous state change listener to avoid multiple callbacks
      if (stateChangeUnsubscribeRef.current) {
        stateChangeUnsubscribeRef.current();
        stateChangeUnsubscribeRef.current = null;
      }

      // Set per-beat timer HUD override text and countdown meter visibility BEFORE performAction renders
      const onBeatChanged = ({ beatId }: { beatId: string }) => {
        const beat = story.getBeat(beatId);
        if (rendererRef.current && beat) {
          const timeDisplayMode = (beat as any)?.timeDisplayMode || 'fictionalTime';
          const overrideCountdownMeter = (beat as any)?.overrideCountdownMeter || false;
          (rendererRef.current as any).setOverrideCountdownMeter?.(overrideCountdownMeter);

          const ftCfg = (rendererRef.current as any)?._fictionalTimeConfig;

          if (timeDisplayMode === 'none') {
            // Hide timer HUD content for this beat
            (rendererRef.current as any).setTimerHudOverrideText?.(undefined);
            (rendererRef.current as any).setFictionalTimeText?.(undefined);
          } else if (timeDisplayMode === 'manual') {
            // Use manual text override
            const overrideText = (beat as any)?.timeDisplayText || undefined;
            (rendererRef.current as any).setTimerHudOverrideText?.(overrideText);
            (rendererRef.current as any).setFictionalTimeText?.(undefined);
          } else {
            // Default 'fictionalTime' mode: clear override, show fictional time
            (rendererRef.current as any).setTimerHudOverrideText?.(undefined);
            if (ftCfg?.enabled && ftCfg.showInTimerHud) {
              const formatted = context.formatFictionalTime(ftCfg.displayFormat, ftCfg.initialTime);
              (rendererRef.current as any).setFictionalTimeText?.(formatted);
            }
          }
        }
      };
      context.on('beatChanged', onBeatChanged);

      const unsubscribeBeat = (rendererRef.current as any).onStateChange?.('currentBeatInfo', (beatInfo: { id: string; name: string; type: string } | null) => {
        if (beatInfo) {
          const beat = story.getBeat(beatInfo.id);
          setCurrentBeat(beat || null);
          setUnlinkedNotice(null);
          // Update debug info when beat changes
          updateDebugInfo();
        }
      });
      const unsubscribeUnlinked = (rendererRef.current as any).onStateChange?.('unlinkedChoice', (info: { beatName?: string; choiceText: string } | undefined) => {
        if (info) {
          setUnlinkedNotice(`"${info.choiceText}" isn't linked to a beat yet, so nothing happens. Pick where it leads in the Properties panel of "${info.beatName || 'this beat'}".`);
        }
      });

      // Store unsubscribe function to clean up on next start
      stateChangeUnsubscribeRef.current = () => {
        unsubscribeBeat?.();
        unsubscribeUnlinked?.();
      };

      // Subscribe to context events for state updates
      context.on('variableChanged', updateDebugInfo);
      context.on('counterChanged', updateDebugInfo);
      // Owned counters (bare names resolved to their unique owning
      // character, and explicit owners) emit characterCounterChanged —
      // without this the HUD meters only refreshed on beat transitions.
      context.on('characterCounterChanged', updateDebugInfo);
      context.on('inventoryChanged', updateDebugInfo);
      context.on('reset', updateDebugInfo);
      context.on('selectiveReset', updateDebugInfo);
      if (import.meta.env.DEV) (window as any).__previewContext = context;
      // Step 4 / Phase 2: re-render the affect panel when mood / sentiment
      // changes via UpdateAffect beats or future emotion firings.
      context.on('characterMoodChanged', updateDebugInfo);
      context.on('characterSentimentChanged', updateDebugInfo);
      // Step 5: emotion firings + per-beat decay also re-render the panel.
      context.on('characterEmotionChanged', updateDebugInfo);
      context.on('characterVariantChanged', updateDebugInfo);
      // A character's HUD appears when the player first meets them.
      context.on('characterAppeared', updateDebugInfo);
      // A cast the story makes (or the Debug panel) replaces the noted source.
      context.on('roleCast', ({ role, characterId }: { role: string; characterId: string }) => {
        if (roleSourceRef.current[role]?.holder !== characterId) {
          roleSourceRef.current = { ...roleSourceRef.current, [role]: { holder: characterId, source: 'story' } };
        }
        updateDebugInfo();
      });

      // On in-story restart (EndScreen/AISummary → context.reset / selectiveReset),
      // the renderer's HUD state is not cleared automatically. Clear stale timer
      // HUD state and restore the fictional-time display from global config.
      const onStoryReset = () => {
        if (!rendererRef.current) return;
        (rendererRef.current as any).setTimerHudState?.(undefined);
        (rendererRef.current as any).setTimerHudOverrideText?.(undefined);
        const ftCfg = (rendererRef.current as any)?._fictionalTimeConfig;
        if (ftCfg?.enabled && ftCfg.initialTime) {
          context.setFictionalTime(ftCfg.initialTime);
          if (ftCfg.showInTimerHud) {
            const formatted = context.formatFictionalTime(ftCfg.displayFormat, ftCfg.initialTime);
            (rendererRef.current as any).setFictionalTimeText?.(formatted);
          } else {
            (rendererRef.current as any).setFictionalTimeText?.(undefined);
          }
        } else {
          (rendererRef.current as any).setFictionalTimeText?.(undefined);
        }
      };
      context.on('reset', onStoryReset);
      context.on('selectiveReset', (options: any) => {
        if (options?.timers || options?.fictionalTime) onStoryReset();
      });

      // Listen for fictional time changes and update renderer
      context.on('fictionalTimeChanged', () => {
        if (!rendererRef.current) return;
        const ftCfg = (rendererRef.current as any)?._fictionalTimeConfig;
        if (ftCfg?.enabled && ftCfg.showInTimerHud) {
          const formatted = context.formatFictionalTime(ftCfg.displayFormat, ftCfg.initialTime);
          (rendererRef.current as any).setFictionalTimeText?.(formatted);
        }
      });

      // Set up timer manager for defaultTarget timers (used by DurScreen, timed beats)
      const timerManager = context.getTimerManager();

      const updateTimers = () => {
        const timers = timerManager.getActiveTimers();
        setActiveTimers(timers);

        // Update renderer's timer state for progress bar
        if (rendererRef.current) {
          // Find default target timer (created by Beat.execute when showTimer is true)
          const defaultTargetTimer = timers.find((t: any) => t.name?.startsWith('defaultTarget_'));

          if (defaultTargetTimer) {
            // Extract beatId from timer name: defaultTarget_<beatId>
            const beatId = defaultTargetTimer.name.replace('defaultTarget_', '');
            const beat = story.getBeat(beatId);

            // Only show progress bar if beat has showTimer: true
            if (beat?.showTimer) {
              (rendererRef.current as any).setTimerState?.({
                totalTime: defaultTargetTimer.totalTime || defaultTargetTimer.remainingTime + 1,
                remainingTime: defaultTargetTimer.remainingTime,
                visible: true,
                label: undefined,
              });
            } else {
              (rendererRef.current as any).setTimerState?.(undefined);
            }
          } else {
            // No active default target timer
            (rendererRef.current as any).setTimerState?.(undefined);
          }
        }
      };

      // Update timer HUD state for named timers (auto-detect: always supply timer data when available)
      const updateTimerHud = () => {
        if (!rendererRef.current) return;
        const hudConfig = (rendererRef.current as any).timerHudConfig;
        if (!hudConfig?.enabled) return;

        const timers = timerManager.getActiveTimers();
        // Find the matching timer by name, or first active if timerName is empty
        const timerName = hudConfig.timerName;
        const timer = timerName
          ? timers.find((t: any) => t.name === timerName)
          : timers.find((t: any) => !t.name?.startsWith('defaultTarget_'));

        if (timer) {
          (rendererRef.current as any).setTimerHudState?.({
            totalTime: timer.totalTime || timer.remainingTime + 1,
            remainingTime: timer.remainingTime,
          });
        } else {
          (rendererRef.current as any).setTimerHudState?.(undefined);
        }
      };

      // Update countdown meter when counters change
      const updateCountdownMeter = () => {
        if (!rendererRef.current) return;
        const meterConfig = (rendererRef.current as any).countdownMeterConfig;
        if (!meterConfig?.enabled || !meterConfig.counterName) return;

        const counterName = meterConfig.counterName;
        const value = context.getCounter(counterName) ?? 0;
        // Use config values as defaults, then try to override from character definitions
        let min = meterConfig.counterMin ?? 0;
        let max = meterConfig.counterMax ?? 100;
        if (previewData.characters) {
          for (const char of previewData.characters) {
            const counter = char.counters?.find((c: any) => c.name === counterName);
            if (counter) {
              min = counter.min ?? min;
              max = counter.max ?? max;
              break;
            }
          }
        }
        (rendererRef.current as any).setCountdownMeterValue?.({ value, min, max });
      };

      timerManager.on('timerStarted', updateTimers);
      timerManager.on('timerTick', updateTimers);
      timerManager.on('timerStopped', updateTimers);

      // Wire timer HUD updates to timer events
      timerManager.on('timerStarted', updateTimerHud);
      timerManager.on('timerTick', updateTimerHud);

      // When timer expires, show 00:00 instead of hiding — the HUD should persist
      // until the story restarts (clear() resets it)
      timerManager.on('timerExpired', ({ name }: { name: string }) => {
        if (!rendererRef.current) return;
        const hudConfig = (rendererRef.current as any).timerHudConfig;
        if (!hudConfig?.enabled) return;
        const matchesName = !hudConfig.timerName || hudConfig.timerName === name;
        if (matchesName) {
          const currentState = (rendererRef.current as any).timerHudState;
          (rendererRef.current as any).setTimerHudState?.({
            totalTime: currentState?.totalTime || 1,
            remainingTime: 0,
          });
        }
      });

      // On timerStopped (manual stop or cleanup), don't clear if timer just expired
      // — the timerExpired handler above already set remainingTime to 0
      // Only clear if the stop is from a restart (which also calls renderer.clear())
      // So we intentionally do NOT call updateTimerHud on timerStopped.

      // Wire countdown meter updates to counter events
      context.on('counterChanged', updateCountdownMeter);
      context.on('characterCounterChanged', updateCountdownMeter);
      // Initial counter meter state
      updateCountdownMeter();

      // A Restore Snapshot changes many values at once, feelings, variants
      // and roles among them: repaint the HUDs, and take a timer the
      // restore stopped off the timer HUD.
      context.on('snapshotRestored', ({ parts }: { parts?: string[] }) => {
        updateDebugInfo();
        updateCountdownMeter();
        const hudConfig = (rendererRef.current as any)?.timerHudConfig;
        if (hudConfig?.enabled && (!parts?.length || parts.includes('timers'))) {
          const running = timerManager.getActiveTimers().filter((t: any) => !t.name?.startsWith('defaultTarget_'));
          const shown = hudConfig.timerName ? running.some((t: any) => t.name === hudConfig.timerName) : running.length > 0;
          if (!shown) (rendererRef.current as any).setTimerHudState?.(undefined);
        }
      });

      // Handle timer expiration - cancel pending action so the engine can process the interrupt.
      // The engine's built-in timerInterruptBeat mechanism handles navigation to the target beat.
      // cancelPendingAction resolves the pending promise so beat.execute() returns,
      // and the engine loop picks up timerInterruptBeat for the next beat.
      timerManager.on('timerExpired', ({ name, targetBeat }: { name: string; targetBeat?: string }) => {
        if (targetBeat && rendererRef.current) {
          console.log(`[PreviewWindow] Timer "${name}" expired → target: ${targetBeat}. Cancelling pending action for engine interrupt.`);
          (rendererRef.current as any).cancelPendingAction?.();
        }
      });

      // Initial debug info
      updateDebugInfo();

      // Start background music if configured
      // StoryEngine (from @asaps/core) doesn't handle background music,
      // so we need to handle it here using the AudioManager
      const soundSettings = previewData.settings?.sound;
      if (soundSettings && soundEnabled) {
        const backgroundMusicAssetId = soundSettings.backgroundMusicAssetId;
        const backgroundMusicUrl = soundSettings.backgroundMusic;

        if ((backgroundMusicAssetId || backgroundMusicUrl) && !soundSettings.mute) {
          try {
            const audioManager = getAudioManager();
            // Stop any existing sounds first to prevent duplicates on restart
            audioManager.stopAllSounds();
            const volume = (soundSettings.backgroundVolume || 70) / 100;

            let audioUrl: string | null = null;

            // First priority: use backgroundMusicAssetId if available
            if (backgroundMusicAssetId && previewData.assets) {
              const asset = previewData.assets.find((a: Asset) => a.id === backgroundMusicAssetId);
              if (asset?.url) {
                audioUrl = asset.url;
                console.log(`[PreviewWindow] Found background music asset: ${asset.name}`);
              }
            }

            // Fallback: try to find asset by URL or name reference
            if (!audioUrl && backgroundMusicUrl && previewData.assets) {
              const audioAsset = previewData.assets.find((a: Asset) =>
                a.id === backgroundMusicUrl ||
                a.name === backgroundMusicUrl ||
                a.url === backgroundMusicUrl ||
                a.name?.replace(/\.[^/.]+$/, '') === backgroundMusicUrl
              );
              if (audioAsset?.url) {
                audioUrl = audioAsset.url;
                console.log(`[PreviewWindow] Found background music by name match: ${audioAsset.name}`);
              }
            }

            // Fallback: external URL
            if (!audioUrl && backgroundMusicUrl?.startsWith('http')) {
              audioUrl = backgroundMusicUrl;
            }

            if (audioUrl) {
              // Fetch and play as blob for better caching
              try {
                const response = await fetch(audioUrl);
                if (response.ok) {
                  const blob = await response.blob();
                  await audioManager.playSoundFromBlob(blob, volume, true, audioUrl); // true = loop
                  console.log('[PreviewWindow] Background music started successfully');
                }
              } catch (fetchError) {
                // Fallback to direct URL playback
                console.warn('[PreviewWindow] Blob fetch failed, trying direct URL:', fetchError);
                await audioManager.playSound(audioUrl, volume, true);
              }
            } else {
              console.warn(`[PreviewWindow] Could not resolve background music. AssetId: ${backgroundMusicAssetId}, URL: ${backgroundMusicUrl}`);
            }
          } catch (error) {
            console.warn('[PreviewWindow] Failed to start background music:', error);
          }
        }
      }

      // The runtime AI adapter is normally wired by the previewData effect,
      // but a fresh window that starts straight on an AI beat could reach
      // the beat before that wiring landed ("AI features require
      // configuration" on a configured install). The start path now
      // guarantees it: if the renderer has no service and a config exists,
      // wire the same adapter here, language directives included.
      if (rendererRef.current && !rendererRef.current.getState('aiService')) {
        let lateAdapter = createAIServiceAdapter();
        if (lateAdapter) {
          const pd = previewDataRef.current;
          if (pd?.activeLanguage) {
            lateAdapter = createLanguageAwareAdapter(lateAdapter, pd.activeLanguage, pd.settings?.translation?.sourceLanguage || 'en');
          }
          rendererRef.current.setState('aiService', lateAdapter);
          console.log('[PreviewWindow] AI service adapter wired at start (effect had not run yet)');
        }
      }

      // Start from the specified beat or the beginning
      const actualStartBeat = overrideBeatId || startBeatId || undefined;
      await engineRef.current.start(actualStartBeat);

    } catch (error) {
      console.error('[PreviewWindow] Preview error:', error);
    } finally {
      // Only the current run cleans up (a Restart's old run returns later).
      if (myRun === previewRunRef.current) {
        setIsRunning(false);
        // The run loop resolving WITHOUT a Stop/Pause request means the story
        // ended on its own. Ending anywhere but an endScreen is almost always
        // a dead end the author should know about.
        if (!stopRequestedRef.current && engineRef.current) {
          try {
            const lastId = engineRef.current.getContext().getCurrentBeatId();
            const lastBeat = lastId ? story?.getBeat(lastId) : null;
            // (Set by the engine's deadEnd listener while the run played.)
            const stop = missingLinkRef.current as { beatId: string; missingBeatId: string } | null;
            const missing = stop?.beatId === lastId ? stop.missingBeatId : null;
            if (lastBeat && missing) {
              setEndedNotice(
                `Story stopped at "${lastBeat.name || lastId}": it leads to a beat that no longer exists (${missing}). Players would see "The story ends here". Link it to a beat that exists — Debug ▸ Problems lists every link like this.`
              );
            } else if (lastBeat && lastBeat.type !== 'endScreen') {
              setEndedNotice(
                `Story ended at "${lastBeat.name || lastId}" — this beat has no outgoing connection. Wire it onward in the flowchart (or make it an End Screen).`
              );
            }
          } catch { /* engine already torn down — nothing to report */ }
        }
      }
    }
  }, [story, previewData, startBeatId, selectedPreset, soundEnabled]);

  /**
   * Start from the "ready to preview" state. When the start state was chosen
   * automatically and its path asks the player for input, ask for those
   * answers first (pre-filled with the last ones typed); the dialog then
   * starts the run.
   */
  const startFromWaiting = () => {
    const generated = selectedPreset?.id === 'auto_0' ? generatedPresets[0] : undefined;
    if (generated?.inputTextBeats?.length && !typedValuesSettledRef.current) {
      setPendingPreset(selectedPreset);
      setPendingInputTextBeats(generated.inputTextBeats.map(b => (
        lastTypedValuesRef.current[b.variableName] !== undefined
          ? { ...b, simulatedValue: lastTypedValuesRef.current[b.variableName] }
          : b
      )));
      valuesDialogFromStartRef.current = true;
      setShowInputTextModal(true);
      return;
    }
    setIsWaitingToStart(false);
    startPreview(startBeatId || undefined, false);
  };

  // Auto-start preview when story is loaded
  // Note: Auto-start is disabled. User must click to start preview.
  // This provides clearer UX - user sees which beat they'll preview before it runs.

  // Restart preview
  // pauseOnStart: true to pause at first beat (useful when reviewing with preset state)
  const handleRestart = useCallback((overrideBeatId?: string, overridePreset?: StatePreset | null, pauseOnStart: boolean = false) => {
    try {
      const audioManager = getAudioManager();
      audioManager.stopAllSounds();
      audioManager.setMuted(false);
    } catch (error) {
      console.warn('[PreviewWindow] Error stopping sounds:', error);
    }
    getTTSService().stop();

    if (rendererRef.current) {
      rendererRef.current.clear();
    }
    setCurrentBeat(null);
    setSoundEnabled(true);
    setIsPaused(false);
    setDebugInfo({});
    setActiveTimers([]);
    startPreview(overrideBeatId, pauseOnStart, overridePreset);
  }, [startPreview]);

  // Keep ref updated for use in message handler
  handleRestartRef.current = handleRestart;

  // Stop preview
  const stopPreview = useCallback(() => {
    try {
      const audioManager = getAudioManager();
      audioManager.setMuted(false);
      audioManager.stopAllSounds();
    } catch (error) {
      console.warn('[PreviewWindow] Error stopping audio:', error);
    }

    if (engineRef.current) {
      stopRequestedRef.current = true;
      const context = engineRef.current.getContext();
      context.getTimerManager().stopAllTimers();
      engineRef.current.stop();
    }
    if (rendererRef.current) {
      rendererRef.current.clear();
    }
    setIsRunning(false);
    setIsPaused(false);
    setCurrentBeat(null);
    setSoundEnabled(true);
    setDebugInfo({});
    setActiveTimers([]);
  }, []);

  // Pause preview
  const pausePreview = useCallback(() => {
    if (engineRef.current && isRunning && !isPaused) {
      stopRequestedRef.current = true;
      engineRef.current.pause();
      setIsPaused(true);
      setIsRunning(false);
      console.log('[PreviewWindow] Paused');
    }
  }, [isRunning, isPaused]);

  // Resume preview
  const resumePreview = useCallback(async () => {
    if (engineRef.current && isPaused) {
      setIsPaused(false);
      setIsRunning(true);
      await engineRef.current.resume();
      console.log('[PreviewWindow] Resumed');
    }
  }, [isPaused]);

  // Sound toggle
  const handleSoundToggle = useCallback(() => {
    const newSoundEnabled = !soundEnabled;
    setSoundEnabled(newSoundEnabled);
    try {
      const audioManager = getAudioManager();
      audioManager.setMuted(!newSoundEnabled);
    } catch (error) {
      console.warn('[PreviewWindow] Error toggling sound:', error);
    }
  }, [soundEnabled]);

  const handleTTSToggle = useCallback(() => {
    const newEnabled = !ttsEnabled;
    setTtsEnabled(newEnabled);
    try {
      // For this Preview only. It used to store the app's own TTS switch:
      // switched off here, the app's was off too, and with it the next
      // export's reading aloud (author's decision, 2026-11-22). A Preview
      // opens with the app's setting.
      getTTSService().setEnabled(newEnabled);
      if (!newEnabled) getTTSService().stop();
      else getTTSService().warmUp();
    } catch (error) {
      console.warn('[PreviewWindow] Error toggling TTS:', error);
    }
  }, [ttsEnabled]);

  const handleSTTToggle = useCallback(() => {
    const newEnabled = !sttEnabled;
    setSttEnabled(newEnabled);
    try {
      // For this Preview only, like the TTS button above.
      getSTTService().setEnabled(newEnabled);
      if (!newEnabled) getSTTService().stopListening();
    } catch (error) {
      console.warn('[PreviewWindow] Error toggling STT:', error);
    }
  }, [sttEnabled]);

  // Export play session log
  const exportSessionLog = useCallback(() => {
    const context = engineRef.current?.getContext();
    if (!context) return;

    const storyObj = context.getStory();
    const timeline = context.getTimeline();
    const variables = context.getVariables();
    const counters = context.getCounters();
    const inventory = context.getInventoryEntries();
    const visitedBeats = context.getVisitedBeats();
    const timers = context.getTimers();
    const fictionalTime = context.getFictionalTime?.();

    const lines: string[] = [];
    const now = new Date().toISOString();
    const storyTitle = previewData?.storyData?.title || 'Untitled';
    const fmt = (ts: number) => new Date(ts).toLocaleTimeString();

    lines.push(`ASAPS Play Session Log`);
    lines.push(`======================`);
    lines.push(`Story: ${storyTitle}`);
    lines.push(`Exported: ${now}`);
    lines.push(`Current Beat: ${currentBeat?.name || 'none'} (${currentBeat?.id || '-'})`);
    lines.push(``);

    // ── SECTION 1: OVERVIEW ──────────────────────────────
    lines.push(`════════════════════════════════════════════`);
    lines.push(`OVERVIEW`);
    lines.push(`════════════════════════════════════════════`);
    lines.push(``);

    // Beat path (compact) — include current beat even if not yet in timeline
    const beatEvents = timeline.filter(e => e.type === 'beat-enter');
    const currentBeatInTimeline = currentBeat && beatEvents.some(e => e.beatId === currentBeat.id);
    const totalBeats = beatEvents.length + (currentBeat && !currentBeatInTimeline ? 1 : 0);
    lines.push(`Beat Path (${totalBeats} beats)`);
    lines.push(`-------------------------------------------`);
    beatEvents.forEach((e, i) => {
      lines.push(`  ${i + 1}. [${fmt(e.timestamp)}] [${e.beatType}] ${e.beatName || e.beatId}`);
    });
    if (currentBeat && !currentBeatInTimeline) {
      lines.push(`  ${beatEvents.length + 1}. [${fmt(Date.now())}] [${currentBeat.type}] ${currentBeat.name} (current)`);
    }
    lines.push(``);

    // Final state
    const varEntries = Object.entries(variables);
    const counterEntries = Object.entries(counters);
    if (varEntries.length > 0 || counterEntries.length > 0 || inventory.length > 0) {
      lines.push(`Final State`);
      lines.push(`-------------------------------------------`);
      varEntries.forEach(([k, v]) => lines.push(`  var  ${k} = ${JSON.stringify(v)}`));
      counterEntries.forEach(([k, v]) => lines.push(`  ctr  ${k} = ${v}`));
      inventory.forEach(item => lines.push(`  inv  ${item.name}${item.quantity > 1 ? ` x${item.quantity}` : ''}`));
      const timerEntries = Object.entries(timers);
      timerEntries.forEach(([k, t]) => lines.push(`  tmr  ${k}: ${(t as any).value}s${(t as any).target ? ` -> ${(t as any).target}` : ''}`));
      if (fictionalTime) lines.push(`  time ${JSON.stringify(fictionalTime)}`);
      lines.push(``);
    }

    // Summary stats
    const choiceCount = timeline.filter(e => e.type === 'choice').length;
    const branchCount = timeline.filter(e => e.type === 'branch').length;
    const aiCount = timeline.filter(e => e.type === 'ai-output').length;
    lines.push(`Statistics`);
    lines.push(`-------------------------------------------`);
    lines.push(`  Unique beats visited: ${visitedBeats.length}`);
    lines.push(`  Total beat transitions: ${beatEvents.length}`);
    lines.push(`  Choices made: ${choiceCount}`);
    lines.push(`  Branch decisions: ${branchCount}`);
    lines.push(`  AI outputs: ${aiCount}`);
    lines.push(``);

    // ── SECTION 2: DETAILED TIMELINE ─────────────────────
    lines.push(`════════════════════════════════════════════`);
    lines.push(`DETAILED TIMELINE`);
    lines.push(`════════════════════════════════════════════`);
    lines.push(``);

    let eventNum = 0;
    for (const event of timeline) {
      eventNum++;
      const time = fmt(event.timestamp);

      switch (event.type) {
        case 'beat-enter':
          lines.push(`${eventNum}. [${time}] [${event.beatType}] ${event.beatName || event.beatId} (${event.beatId})`);
          break;

        case 'choice':
          lines.push(`${eventNum}. [${time}] CHOICE at ${event.beatName || event.beatId}`);
          if (event.choiceContext) {
            lines.push(`     Q: ${event.choiceContext}`);
          }
          lines.push(`     -> "${event.choiceText}"`);
          break;

        case 'branch': {
          const target = event.targetBeatName || event.targetBeatId || '?';
          lines.push(`${eventNum}. [${time}] [${event.beatType}] ${event.beatName || event.beatId} branched to ${target}`);
          if (event.reason) {
            lines.push(`     because: ${event.reason}`);
          }
          break;
        }

        case 'ai-output': {
          // Skip raw dialog tree JSON — internal structure, not useful in log
          if (event.text?.startsWith('{"id":')) {
            eventNum--;
            break;
          }
          // Skip per-turn NPC speech from aiDialogTree — already visible in choice context
          if (event.beatType === 'aiDialogTree' && event.text && !event.text.startsWith('[Routing Plan]')) {
            eventNum--;
            break;
          }
          // Label routing plans distinctly
          const isRoutingPlan = event.text?.startsWith('[Routing Plan]');
          const label = isRoutingPlan ? 'routing plan' : 'generated';
          lines.push(`${eventNum}. [${time}] [${event.beatType}] ${event.beatName || event.beatId} ${label}:`);
          if (event.text) {
            // Full text — no truncation, for quality assessment
            event.text.split('\n').forEach(line => {
              lines.push(`     ${line}`);
            });
          }
          break;
        }

        case 'state-change':
          lines.push(`${eventNum}. [${time}] STATE: ${event.stateChange}`);
          break;
      }
    }
    lines.push(``);

    // Download as text file
    const text = lines.join('\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `session-log-${storyTitle.replace(/[^a-zA-Z0-9]/g, '-')}-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [currentBeat, previewData]);

  // Zoom controls
  const handleZoomIn = () => { setIsAutoFit(false); setScale(prev => Math.min(prev + 0.1, 2)); };
  const handleZoomOut = () => { setIsAutoFit(false); setScale(prev => Math.max(prev - 0.1, 0.25)); };
  const handleFitToWindow = () => { setIsAutoFit(true); setScale(fitScale); };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Skip keyboard shortcuts when focus is in an input/textarea
      // This allows users to type normally in inputText beats during preview
      const target = e.target as HTMLElement;
      const isInputFocused = target.tagName === 'INPUT' ||
                             target.tagName === 'TEXTAREA' ||
                             target.isContentEditable;

      // Ctrl/Cmd+I: Toggle inventory (works even in input)
      if ((e.ctrlKey || e.metaKey) && (e.key === 'i' || e.key === 'I')) {
        e.preventDefault();
        setInventoryVisible(prev => !prev);
      }
      // Escape: Stop preview or cancel waiting (works even in input)
      if (e.key === 'Escape') {
        if (isWaitingToStart) {
          setIsWaitingToStart(false);
          navigatedBeatIdRef.current = null;
          setStartBeatId(null);
          setStartMode('beginning');
        } else if (isRunning || isPaused) {
          stopPreview();
        }
      }
      // Space: Start/pause/resume preview (skip if typing in input)
      if (e.key === ' ' && story && !isInputFocused) {
        e.preventDefault();
        if (isWaitingToStart) {
          startFromWaiting();
        } else if (isPaused) {
          resumePreview();
        } else if (isRunning) {
          pausePreview();
        } else {
          startPreview();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isRunning, isPaused, isWaitingToStart, story, startBeatId, startPreview, stopPreview, pausePreview, resumePreview]);

  // The switch starts off: it brings up the inventories set to show on
  // demand. The others are drawn regardless (sideInventoryShown).

  // Update renderer inventory visibility
  useEffect(() => {
    if (rendererRef.current && 'setInventoryVisible' in rendererRef.current) {
      (rendererRef.current as any).setInventoryVisible(inventoryVisible);
    }
  }, [inventoryVisible]);


  // Loading state
  if (connectionStatus === 'connecting' && !previewData) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-600">Connecting to builder...</p>
          <p className="text-sm text-gray-400 mt-2">Waiting for story data</p>
        </div>
      </div>
    );
  }

  // No story loaded
  if (!story) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center text-gray-500">
          <Play className="w-16 h-16 mx-auto mb-4" />
          <p>No story loaded</p>
          <p className="text-sm mt-2">Make changes in the builder to see them here</p>
        </div>
      </div>
    );
  }

  // v0.9.48+ — Mock sensor panel: collapsible overlay shown when the
  // project has any LocationSettings configured (origin or mockLocation).
  // Lets authors simulate GPS / orientation while testing on desktop.
  // Hidden by default to keep the preview chrome clean; toggle button
  // sits in the bottom-right.
  const locationSettings = (previewData?.settings as any)?.location as
    | { originLat?: number; originLng?: number; mockLocation?: { lat: number; lng: number }; venue?: unknown }
    | undefined;
  const hasLocationSettings = !!(
    locationSettings &&
    (locationSettings.originLat !== undefined ||
      locationSettings.originLng !== undefined ||
      locationSettings.mockLocation ||
      // Indoor-only projects (venue + beacons, no GPS origin) need the
      // panel too — its beacon distance sliders are the ONLY way to
      // exercise indoorLocation beats without hardware.
      locationSettings.venue)
  );
  const sensorService = engineRef.current?.getContext()?.getSensorService();
  // Player-position semantics: mockLocation is "where the simulated player
  // is right now" (used for desktop testing). originLat/Lng is the project's
  // geographical anchor (venue center, e.g.) — meaningful for relative-coord
  // beats but NOT a starting position. Prefer mockLocation; fall back to
  // origin only when no mock is set.
  const storyOrigin =
    locationSettings?.mockLocation
      ?? (locationSettings?.originLat !== undefined && locationSettings?.originLng !== undefined
        ? { lat: locationSettings.originLat, lng: locationSettings.originLng }
        : undefined);

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      {/* Header */}
      <div className="bg-white border-b px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="font-semibold text-gray-800 flex items-center gap-2">
            <Play className="w-4 h-4" />
            Preview: {story.getMetadata().title}
          </h1>

          {/* Start mode — an explicit, prominent choice: play from the
              beginning (default) or from a chosen beat. Mid-story starts
              never happen by inference anymore. */}
          {!isRunning && (
            <div className="relative flex items-stretch rounded border border-gray-300">
              <button
                onClick={() => {
                  setStartMode('beginning');
                  navigatedBeatIdRef.current = null;
                  setStartBeatId(null);
                }}
                className={`px-3 py-1.5 text-sm flex items-center gap-1.5 rounded-l ${
                  startMode === 'beginning'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
                title="Play the story from its first beat"
              >
                <Play className="w-3 h-3" />
                From the beginning
              </button>
              <button
                onClick={() => {
                  const target = editorSelectedBeatId && story.getBeat(editorSelectedBeatId)
                    ? editorSelectedBeatId
                    : null;
                  if (target) {
                    setStartMode('selected');
                    navigatedBeatIdRef.current = null;
                    setStartBeatId(target);
                    setIsWaitingToStart(true);
                  } else {
                    setShowBeatMenu(!showBeatMenu);
                  }
                }}
                className={`px-3 py-1.5 text-sm border-l border-gray-300 flex items-center gap-1.5 ${
                  startMode === 'selected'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
                title="Play from a beat mid-story — the selected beat in the editor, or pick one"
              >
                <span className="max-w-44 truncate">
                  {startMode === 'selected' && startBeatId
                    ? `From "${story.getBeat(startBeatId)?.name || startBeatId}"`
                    : editorSelectedBeatId && story.getBeat(editorSelectedBeatId)
                      ? `From "${story.getBeat(editorSelectedBeatId)?.name}"`
                      : 'From a beat…'}
                </span>
              </button>
              <button
                onClick={() => setShowBeatMenu(!showBeatMenu)}
                className={`px-1.5 border-l border-gray-300 rounded-r ${
                  startMode === 'selected' ? 'bg-blue-600 text-white' : 'bg-white text-gray-500 hover:bg-gray-50'
                }`}
                title="Pick any beat to start from"
              >
                <ChevronDown className="w-3 h-3" />
              </button>
              {showBeatMenu && (
                <div className="absolute right-0 top-full mt-1 w-64 max-h-80 overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-lg z-[100]">
                  {story.getAllBeats().map((beat) => (
                    <button
                      key={beat.id}
                      onClick={() => {
                        setStartMode('selected');
                        navigatedBeatIdRef.current = null;
                        setStartBeatId(beat.id);
                        setIsWaitingToStart(true);
                        setShowBeatMenu(false);
                      }}
                      className={`w-full px-3 py-2 text-left text-sm hover:bg-gray-100 ${startBeatId === beat.id ? 'bg-blue-50 text-blue-700' : ''}`}
                    >
                      <div className="font-medium truncate">{beat.name}</div>
                      <div className="text-xs text-gray-500">{beat.type}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Path State dropdown - shows how player could arrive at this beat */}
          {!isRunning && startBeatId && startBeatId !== story.getMetadata().firstBeatId && (
            <div className="relative">
              <button
                onClick={() => setShowPresetMenu(!showPresetMenu)}
                className={`px-3 py-1.5 text-sm border rounded hover:bg-gray-50 flex items-center gap-2 ${
                  generatedPresets.length > 0 && !selectedPreset
                    ? 'border-violet-400 bg-violet-50 text-violet-800'
                    : 'border-gray-300'
                }`}
                title="Start as if the player had already made a particular journey to this beat"
              >
                <Database className="w-3 h-3" />
                <span className="max-w-40 truncate">
                  {isGeneratingPresets ? (
                    presetProgress ? simulationProgressShort(presetProgress, story?.getAllBeats().length ?? 0) : 'Playing through…'
                  ) : selectedPreset ? (
                    selectedPreset.name.replace(/^.*? - /, '') // Show just the path part
                  ) : generatedPresets.length > 0 ? (
                    `Start as if\u2026 (${generatedPresets.length})`
                  ) : (
                    'No paths found'
                  )}
                </span>
                {isGeneratingPresets ? (
                  <RefreshCw className="w-3 h-3 animate-spin" />
                ) : (
                  <ChevronDown className="w-3 h-3" />
                )}
              </button>
              {showPresetMenu && (
                <div className="absolute left-0 top-full mt-1 w-96 max-h-[28rem] overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-lg z-[100]">
                  {/* Header */}
                  <div className="px-3 py-2 border-b border-gray-200 bg-gray-50">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">
                        How did the player arrive here?
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleGeneratePresets();
                        }}
                        className="p-1 hover:bg-gray-200 rounded"
                        title="Re-analyze paths"
                      >
                        <RefreshCw className={`w-3 h-3 ${isGeneratingPresets ? 'animate-spin' : ''}`} />
                      </button>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {totalPathCount} {totalPathCount === 1 ? 'path' : 'paths'} → {generatedPresets.length} {generatedPresets.length === 1 ? 'state that changes' : 'states that change'} what happens from here
                    </div>
                  </div>

                  {/* Clean state option */}
                  <button
                    onClick={() => {
                      navigatedBeatIdRef.current = null; // Allow STORY_UPDATE to work normally
                      setSelectedPreset(null);
                      setShowPresetMenu(false);
                      // Auto-restart preview with no preset (pass null explicitly)
                      // pauseOnStart=true so user can review initial state
                      setTimeout(() => handleRestart(startBeatId || undefined, null, true), 50);
                    }}
                    className={`w-full px-3 py-2 text-left text-sm hover:bg-gray-100 border-b border-gray-100 ${!selectedPreset ? 'bg-blue-50 text-blue-700' : ''}`}
                  >
                    <div className="font-medium">Start fresh (no prior state)</div>
                    <div className="text-xs text-gray-500">All variables reset, no beats visited</div>
                  </button>

                  {isGeneratingPresets ? (
                    <div className="px-3 py-4 text-center text-sm text-gray-500">
                      <RefreshCw className="w-4 h-4 animate-spin mx-auto mb-2" />
                      Analyzing paths...
                    </div>
                  ) : generatedPresets.length === 0 ? (
                    <div className="px-3 py-4 text-center text-sm text-gray-500">
                      No paths found to this beat.
                      <br />
                      <span className="text-xs">Try selecting a different beat.</span>
                    </div>
                  ) : (
                    /* Group presets by outcome */
                    Array.from(presetsByOutcome.entries()).map(([outcome, presets]) => {
                      const groupPathCount = presets.reduce((sum, p) => sum + p.pathCount, 0);
                      return (
                      <div key={outcome}>
                        <div className="px-3 py-1 bg-gray-50 text-xs font-medium text-gray-600 border-t border-gray-200">
                          {outcome.startsWith('With ') ? outcome : `→ ${outcome}`} ({presets.length} {presets.length === 1 ? 'state' : 'states'} from {groupPathCount} {groupPathCount === 1 ? 'path' : 'paths'})
                        </div>
                        {(expandedPresetGroups.has(outcome) ? presets : presets.slice(0, PRESETS_SHOWN)).map((genPreset, idx) => {
                          const { variables, counters, inventory } = genPreset.preset.state;
                          const varCount = Object.keys(variables).length;
                          const counterCount = Object.keys(counters).length;
                          const invCount = inventory.length;

                          // Build a more informative summary
                          const summaryParts: string[] = [];

                          // Show actual variable values if few, otherwise count
                          if (varCount > 0) {
                            if (varCount <= 2) {
                              const varStr = Object.entries(variables)
                                .map(([k, v]) => `${k}=${v}`)
                                .join(', ');
                              summaryParts.push(varStr);
                            } else {
                              summaryParts.push(`${varCount} vars`);
                            }
                          }

                          // Show actual counter values if few, otherwise count
                          if (counterCount > 0) {
                            if (counterCount <= 2) {
                              const counterStr = Object.entries(counters)
                                .map(([k, v]) => `${k}:${v}`)
                                .join(', ');
                              summaryParts.push(counterStr);
                            } else {
                              summaryParts.push(`${counterCount} counters`);
                            }
                          }

                          // Show actual items if few, otherwise count
                          if (invCount > 0) {
                            if (invCount <= 2) {
                              summaryParts.push(inventory.join(', '));
                            } else {
                              summaryParts.push(`${invCount} items`);
                            }
                          }

                          const hasInputText = genPreset.inputTextBeats && genPreset.inputTextBeats.length > 0;

                          return (
                            <button
                              key={idx}
                              onClick={() => {
                                navigatedBeatIdRef.current = null; // Allow STORY_UPDATE to work normally
                                // Convert GeneratedPreset to StatePreset format
                                const preset: StatePreset = {
                                  ...genPreset.preset,
                                  id: `gen_${idx}`,
                                  createdAt: new Date().toISOString(),
                                  modifiedAt: new Date().toISOString(),
                                };
                                setShowPresetMenu(false);

                                // If path has inputText beats, show the modal first
                                if (hasInputText) {
                                  setPendingPreset(preset);
                                  setPendingInputTextBeats(genPreset.inputTextBeats);
                                  setShowInputTextModal(true);
                                } else {
                                  // No inputText beats - proceed immediately
                                  setSelectedPreset(preset);
                                  // Auto-restart preview with the selected path (pass preset directly to avoid state timing issues)
                                  // pauseOnStart=true so user can review initial state with preset
                                  setTimeout(() => handleRestart(startBeatId || undefined, preset, true), 50);
                                }
                              }}
                              className={`w-full px-3 py-2 text-left text-sm hover:bg-gray-100 ${
                                selectedPreset?.name === genPreset.preset.name ? 'bg-blue-50 text-blue-700' : ''
                              }`}
                            >
                              <div className="font-medium truncate flex items-center gap-2">
                                {summaryParts.length > 0 ? summaryParts.join(' • ') : genPreset.pathDescription}
                                {hasInputText && (
                                  <span className="text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded">
                                    {genPreset.inputTextBeats.length} input{genPreset.inputTextBeats.length > 1 ? 's' : ''}
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-gray-500 truncate mt-0.5">
                                {genPreset.pathCount} {genPreset.pathCount === 1 ? 'path' : 'paths'}
                                {summaryParts.length > 0 && ` · ${genPreset.pathDescription}`}
                              </div>
                            </button>
                          );
                        })}
                        {presets.length > PRESETS_SHOWN && (
                          <button
                            onClick={() => setExpandedPresetGroups((prev) => {
                              const next = new Set(prev);
                              if (next.has(outcome)) next.delete(outcome); else next.add(outcome);
                              return next;
                            })}
                            className="w-full px-3 py-1.5 text-left text-xs text-blue-600 hover:bg-gray-100"
                          >
                            {expandedPresetGroups.has(outcome) ? 'Show fewer' : `Show ${presets.length - PRESETS_SHOWN} more`}
                          </button>
                        )}
                      </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isWaitingToStart ? (
            <>
              <button
                onClick={startFromWaiting}
                className="px-4 py-1.5 bg-amber-500 text-white text-sm rounded hover:bg-amber-600 flex items-center gap-2"
              >
                <Play className="w-4 h-4" />
                Start Preview
              </button>
              {/* Only for a mid-story start: go back to the usual start.
                  From the beginning there is nothing to cancel. */}
              {startBeatId && (
                <button
                  onClick={() => {
                    setIsWaitingToStart(false);
                    navigatedBeatIdRef.current = null;
                    setStartBeatId(null);
                    setStartMode('beginning');
                  }}
                  className="px-3 py-1.5 bg-gray-500 text-white text-sm rounded hover:bg-gray-600"
                  title="Don't start at this beat; play from the beginning"
                >
                  From the beginning instead
                </button>
              )}
            </>
          ) : !isRunning && !isPaused ? (
            <button
              onClick={() => startPreview()}
              className="px-4 py-1.5 bg-blue-500 text-white text-sm rounded hover:bg-blue-600 flex items-center gap-2"
            >
              <Play className="w-4 h-4" />
              {selectedPreset ? 'Start with preset' : 'Start'}
            </button>
          ) : isPaused ? (
            <>
              <button
                onClick={resumePreview}
                className="px-3 py-1.5 bg-green-500 text-white text-sm rounded hover:bg-green-600 flex items-center gap-2"
                title="Resume (Space)"
              >
                <Play className="w-4 h-4" />
                Resume
              </button>
              <button
                onClick={stopPreview}
                className="px-3 py-1.5 bg-red-500 text-white text-sm rounded hover:bg-red-600"
              >
                Stop
              </button>
              <button
                onClick={() => handleRestart()}
                className="px-3 py-1.5 bg-gray-500 text-white text-sm rounded hover:bg-gray-600 flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Restart
              </button>
              <button
                onClick={exportSessionLog}
                className="px-3 py-1.5 bg-blue-500 text-white text-sm rounded hover:bg-blue-600 flex items-center gap-2"
                title="Save play session log"
              >
                <Download className="w-4 h-4" />
                Save Log
              </button>
              <div className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded flex items-center gap-1">
                <Pause className="w-3 h-3" />
                Paused
              </div>
            </>
          ) : (
            <>
              <button
                onClick={pausePreview}
                className="px-3 py-1.5 bg-yellow-500 text-white text-sm rounded hover:bg-yellow-600 flex items-center gap-2"
                title="Pause (Space)"
              >
                <Pause className="w-4 h-4" />
                Pause
              </button>
              <button
                onClick={stopPreview}
                className="px-3 py-1.5 bg-red-500 text-white text-sm rounded hover:bg-red-600"
              >
                Stop
              </button>
              <button
                onClick={() => handleRestart()}
                className="px-3 py-1.5 bg-gray-500 text-white text-sm rounded hover:bg-gray-600 flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Restart
              </button>
              <button
                onClick={exportSessionLog}
                className="px-3 py-1.5 bg-blue-500 text-white text-sm rounded hover:bg-blue-600 flex items-center gap-2"
                title="Save play session log"
              >
                <Download className="w-4 h-4" />
                Save Log
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left spacer for balance with debug panel */}
        <div className="w-4 flex-shrink-0" />

        {/* Preview Area */}
        <div
          ref={previewAreaRef}
          className="flex-1 flex items-center justify-center overflow-hidden p-5"
        >
          {/* Stage wrapper - sized to scaled dimensions.
              Phase 1 — when a viewport preset is selected, the stage
              snaps to the preset's pixel dimensions instead of the
              design canvas. The renderer's responsive flow reflows
              against these dims (via the existing P2.5-3 resize
              listener); fixed-canvas projects scale-fit into the
              preset window via transform:scale (their previous
              behavior, just inside a smaller box).
              IMPORTANT — keep the containerRef-bearing div stable
              across preset changes. Earlier I had two parallel
              branches each with its own `<div ref={containerRef}>`,
              and swapping presets mid-preview unmounted the React
              renderer's mount node ("No root available" warning,
              blank stage). Now there's exactly ONE mount node; only
              its wrapping changes. */}
          <div
            style={{
              width: activeStage.width * scale,
              height: activeStage.height * scale,
              flexShrink: 0,
              position: 'relative',
            }}
          >
            <div
              className={`keep-colors relative bg-white shadow-lg transition-all duration-200 ${
                (isPaused || isWaitingToStart) ? 'ring-4 ring-amber-400 ring-offset-2' : ''
              }`}
              /* One sizing rule for both cases: render the stage at its true
                 pixel size and scale it to fit. The preset branch used to skip
                 the transform entirely, so anything larger than the pane was
                 silently cropped rather than shown smaller. */
              style={{
                width: activeStage.width,
                height: activeStage.height,
                transform: `scale(${scale})`,
                transformOrigin: 'top left',
                overflow: 'hidden',
              }}
            >
              {/* Renderer container - SINGLE mount point, lives in
                  one place regardless of preset to keep the React
                  renderer's root attached across viewport changes. */}
              <div ref={containerRef} className="absolute inset-0" />
              {previewViewport && (
                <div
                  className="absolute top-1 left-1 text-[10px] px-1.5 py-0.5 rounded bg-black/40 text-white pointer-events-none select-none z-10"
                  title="Preview viewport (Phase 1)"
                >
                  {previewViewport.width}×{previewViewport.height}
                </div>
              )}

              {/* Mood-pad HUD overlay — top-level layer for screen-docked
                  HUDs that don't depend on the character being placed on
                  stage as a character-type location. Anchored-to-character
                  HUDs are still mounted from PositionedBeatView when the
                  character is on stage. The `debugInfo` state already
                  subscribes to characterMoodChanged events, so this layer
                  re-renders whenever mood updates. */}
              {screenHud && (
                /* Same box, centring and scale as the renderer's fitted stage (the exported player does the same). */
                <div
                  data-testid="preview-hud-box"
                  style={{
                    position: 'absolute',
                    left: '50%', top: '50%',
                    width: hudStage.width, height: hudStage.height,
                    transform: `translate(-50%, -50%) scale(${hudScale})`,
                    transformOrigin: 'center center',
                    pointerEvents: 'none',
                    zIndex: 40,
                  }}
                >
                  <ScreenHudLayer
                    layout={screenHud}
                    stage={hudStage}
                    palette={previewDataRef.current?.emotionPalette}
                    explanation={hudExplanation}
                    collapseKey={currentBeat?.id}
                    zIndex={0}
                  />
                </div>
              )}
              {messagesOpen && (
                <ConversationHistoryPanel
                  conversations={(engineRef.current?.getContext() as any)?.getConversations?.() || []}
                  onClose={() => setMessagesOpen(false)}
                  resolvePicture={resolveLinePicture}
                />
              )}
              {startBlockedReason && (
                <div className="absolute top-2 left-1/2 -translate-x-1/2 z-[60] max-w-[80%] px-3 py-2 rounded bg-red-600 text-white text-sm shadow-lg">
                  {startBlockedReason}
                </div>
              )}
              {unlinkedNotice && isRunning && (
                <div className="absolute top-2 left-1/2 -translate-x-1/2 z-[60] max-w-[80%] px-3 py-2 rounded bg-amber-500 text-white text-sm shadow-lg flex items-start gap-2">
                  <span>{unlinkedNotice}</span>
                  <button
                    onClick={() => setUnlinkedNotice(null)}
                    className="font-bold px-1 hover:opacity-70"
                    title="Dismiss"
                  >×</button>
                </div>
              )}
              {endedNotice && !isRunning && (
                <div className="absolute top-2 left-1/2 -translate-x-1/2 z-[60] max-w-[80%] px-3 py-2 rounded bg-amber-500 text-white text-sm shadow-lg flex items-start gap-2">
                  <span>{endedNotice}</span>
                  <button
                    onClick={() => setEndedNotice(null)}
                    className="font-bold px-1 hover:opacity-70"
                    title="Dismiss"
                  >×</button>
                </div>
              )}
              {/* Waiting to start overlay - shows when navigated to a beat but not yet started */}
              {isWaitingToStart && (
                <div
                  className="absolute inset-0 z-50 bg-gray-900/30 cursor-pointer flex items-center justify-center"
                  onClick={(e) => {
                    e.stopPropagation();
                    startFromWaiting(); // Start without auto-pause (asks for typed answers first if needed)
                  }}
                  title="Click to start preview"
                >
                  <div className="bg-black/80 text-white px-6 py-3 rounded-lg text-base flex items-center gap-3 shadow-lg">
                    <Play className="w-5 h-5" />
                    {startBeatId
                      ? `Click to preview from "${story?.getBeat(startBeatId)?.name || startBeatId}"`
                      : 'Click to play from the beginning'}
                  </div>
                </div>
              )}
              {/* Pause overlay - blocks all interaction including hover */}
              {isPaused && !isWaitingToStart && (
                <div
                  className="absolute inset-0 z-50 bg-black/20 cursor-pointer flex items-end justify-center pb-4"
                  onClick={(e) => {
                    e.stopPropagation();
                    resumePreview();
                  }}
                  title="Click to resume"
                >
                  <div className="bg-black/70 text-white px-4 py-2 rounded-full text-sm flex items-center gap-2 shadow-lg">
                    <Play className="w-4 h-4" />
                    Click anywhere to continue
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Debug Panel */}
        {showDebugPanel && (
          <div className="w-72 bg-gray-100 p-4 border-l overflow-y-auto">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Info className="w-4 h-4" />
              Debug Info
            </h3>

            {currentBeat ? (
              <div className="space-y-3">
                {/* Current Beat */}
                <div className="bg-white p-3 rounded-lg">
                  <div className="text-sm font-medium text-gray-600">Current Beat</div>
                  <div className="font-semibold">{currentBeat.name}</div>
                  <div className="text-xs text-gray-500">{beatTypeLabel(currentBeat.type)} · {currentBeat.id}</div>
                </div>

                {/* Character Affect (Step 4 Phase 2) — current mood + top
                    sentiments per defined character. Updates live as the
                    story plays, driven by characterMoodChanged /
                    characterSentimentChanged events on the StoryContext. */}
                {(() => {
                  const ctx = engineRef.current?.getContext();
                  const chars = previewDataRef.current?.characters;
                  if (!ctx || !chars || chars.length === 0) return null;
                  // Only render the mood tracker when the story actually
                  // uses the affect system — otherwise it's dead space.
                  // Authored signals OR (fallback) affect that moved at
                  // runtime, e.g. AI-conversation sentiment extraction.
                  const usesAffect =
                    storyUsesAffect(chars, story?.getAllBeats?.() || []) ||
                    anyLiveAffect(chars, {
                      getCharacterMood: (id: string) => ctx.getCharacterMood(id),
                      getCharacterSentiments: (id: string) => ctx.getCharacterSentiments(id),
                      getCharacterEmotions: (id: string) => ctx.getCharacterEmotions(id),
                    });
                  if (!usesAffect) return null;
                  return (
                    <CharacterAffectPanel
                      characters={chars}
                      context={{
                        getCharacterMood: (id: string) => ctx.getCharacterMood(id),
                        getCharacterSentiments: (id: string) => ctx.getCharacterSentiments(id),
                        getCharacterEmotions: (id: string) => ctx.getCharacterEmotions(id),
                      }}
                      emotionPalette={previewDataRef.current?.emotionPalette}
                    />
                  );
                })()}

                {/* Visited Beats — beats injected by a mid-story start preset are
                    badged "seeded": visited-beat conditions treat them as visited,
                    but the player never saw them in this run. */}
                {debugInfo.visitedBeats && debugInfo.visitedBeats.length > 0 && (() => {
                  const seededSet = new Set(debugInfo.seededBeats || []);
                  const seededCount = debugInfo.visitedBeats.filter((b: string) => seededSet.has(b)).length;
                  return (
                    <div className="bg-white p-3 rounded-lg">
                      <div className="text-sm font-medium text-gray-600 mb-2">
                        Visited Beats ({debugInfo.visitedBeats.length})
                        {seededCount > 0 && (
                          <span
                            className="ml-1 font-normal text-xs text-amber-600"
                            title="Seeded beats were injected by the start-from-beat state, not visited in this run"
                          >
                            — {seededCount} seeded by start state
                          </span>
                        )}
                      </div>
                      <div className="space-y-1 max-h-32 overflow-y-auto">
                        {debugInfo.visitedBeats.map((beatId: string, idx: number) => {
                          const beat = story?.getBeat(beatId);
                          const seeded = seededSet.has(beatId);
                          return (
                            <div key={`${beatId}-${idx}`} className="text-xs text-gray-600 flex items-center gap-1">
                              <ChevronRight className="w-3 h-3" />
                              {beat?.name || beatId}
                              {seeded && (
                                <span
                                  className="text-[10px] text-amber-700 bg-amber-50 border border-amber-200 px-1 rounded"
                                  title="Not visited in this run — injected by the start-from-beat state so visited-beat conditions behave as if the player took this path"
                                >
                                  seeded
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                {/* Roles — who plays each cast role now; pick another to test
                    that version of the story from here on. */}
                {debugInfo.roles && debugInfo.roles.length > 0 && (
                  <div className="bg-white p-3 rounded-lg" data-testid="debug-roles">
                    <div className="text-sm font-medium text-gray-600 mb-2">Roles</div>
                    <div className="space-y-1">
                      {debugInfo.roles.map((r) => (
                        <div key={r.id}>
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono text-gray-600" title={r.name}>@{r.id}</span>
                          <select
                            value={r.holder ?? ''}
                            title={r.cast ? 'Who plays this role now — pick another to test it' : 'Not chosen yet: this is the default'}
                            onChange={(e) => {
                              const ctx = engineRef.current?.getContext() as any;
                              if (!e.target.value) return;
                              roleSourceRef.current = { ...roleSourceRef.current, [r.id]: { holder: e.target.value, source: 'debug' } };
                              ctx?.castRole?.(r.id, e.target.value);
                            }}
                            className="min-w-0 max-w-[60%] px-1 py-0.5 border border-gray-300 rounded text-xs"
                          >
                            {r.candidates.map((c) => (
                              <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                          </select>
                        </div>
                        <div className="text-[10px] text-gray-500 text-right -mt-0.5" data-testid={`debug-role-source-${r.id}`}>
                          {ROLE_SOURCE_LABELS[r.source]}
                        </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Characters — the runtime's automatic per-character state:
                    which variant is active (random draw or chosen; switch it
                    here to test another) and whether the HUD shows yet. */}
                {debugInfo.characters && debugInfo.characters.some(c => c.variants.length > 0 || c.hud !== 'shown') && (
                  <div className="bg-white p-3 rounded-lg">
                    <div className="text-sm font-medium text-gray-600 mb-2">Characters</div>
                    <div className="space-y-2">
                      {debugInfo.characters.map((c) => (
                        <div key={c.id} className="text-xs space-y-1">
                          {c.variants.length > 0 && (
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-gray-600">{c.code}.variant:</span>
                              <select
                                value={c.variantId ?? ''}
                                title={c.drawn ? 'Drawn at random at story start — pick another to test it' : 'Active variant — pick another to test it'}
                                onChange={(e) => {
                                  const ctx = engineRef.current?.getContext() as any;
                                  ctx?.setActiveCharacterVariant?.(c.id, e.target.value || null);
                                }}
                                className="min-w-0 max-w-[55%] px-1 py-0.5 border border-gray-300 rounded font-mono text-xs"
                              >
                                <option value="">(none)</option>
                                {c.variants.map(v => <option key={v.id} value={v.id}>{v.id}</option>)}
                              </select>
                            </div>
                          )}
                          <div className="flex items-center justify-between gap-2 text-gray-500">
                            <span>{c.code} HUD{c.drawn ? ' · variant drawn at random' : ''}</span>
                            {c.hudEmpty ? (
                              <span className="text-gray-400" title="This character has no counter set to show, no inventory frame and no mood frame, so there is nothing for a HUD to show. Add them in the Character Manager.">nothing to show</span>
                            ) : (
                              <span className={c.hud === 'shown' ? 'text-green-700' : 'text-amber-700'}>{c.hud === 'shown' ? 'shown' : `hidden ${c.hud}`}</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Variables */}
                {debugInfo.variables && Object.keys(debugInfo.variables).length > 0 && (
                  <div className="bg-white p-3 rounded-lg">
                    <div className="text-sm font-medium text-gray-600 mb-2">Variables</div>
                    <div className="space-y-1">
                      {Object.entries(debugInfo.variables).map(([key, value]) => {
                        const display = JSON.stringify(value);
                        // Long values drop to their own line under the name so
                        // the full content is readable (and editable) in place.
                        const long = display.length > DEBUG_VALUE_LONG;
                        return (
                          <div
                            key={key}
                            className={`text-xs flex gap-2 ${long ? 'flex-col items-stretch' : 'items-center justify-between'}`}
                          >
                            <span className="font-mono text-gray-600 break-all">{key}:</span>
                            <DebugValueInput
                              display={display}
                              onCommit={(raw) => {
                                const ctx = engineRef.current?.getContext();
                                if (!ctx) return;
                                // JSON first (numbers, booleans, quoted strings,
                                // null); bare words fall back to plain strings.
                                let parsed: any = raw;
                                try { parsed = JSON.parse(raw); } catch { /* string */ }
                                ctx.setVariable(key, parsed);
                              }}
                              className={long ? '' : 'w-24'}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Counters */}
                {debugInfo.counters && Object.keys(debugInfo.counters).length > 0 && (
                  <div className="bg-white p-3 rounded-lg">
                    <div className="text-sm font-medium text-gray-600 mb-2">Counters</div>
                    <div className="space-y-2">
                      {Object.entries(debugInfo.counters).map(([key, value]) => {
                        // Scoped counters arrive as '<bucketKey>.<name>' where the
                        // bucket key is the character ID (char_0). Resolve the
                        // owning character so the label uses their real code name
                        // (red.aggressive — the documented reference syntax) and
                        // the counter DEFINITION is found again (it lives on the
                        // character; a raw-key lookup matched nothing, which also
                        // silently dropped the level-meter bars).
                        const dot = key.lastIndexOf('.');
                        const ownerKey = dot > 0 ? key.slice(0, dot) : null;
                        const counterName = dot > 0 ? key.slice(dot + 1) : key;
                        const ownerChar = ownerKey
                          ? previewData?.characters?.find(c => c.id === ownerKey || (c as any).name === ownerKey)
                          : null;
                        const counterDef = ownerChar
                          ? (ownerChar.counters || []).find(c => c.name === counterName)
                          : previewData?.characters?.flatMap(c => c.counters || []).find(c => c.name === key);
                        const label = ownerChar
                          ? `${(ownerChar as any).name || ownerChar.id}.${counterName}`
                          : (counterDef?.displayName || key);
                        const showMeter = counterDef?.showLevelMeter;
                        const orientation = counterDef?.levelMeterOrientation || 'horizontal';
                        const color = counterDef?.color || '#3B82F6';
                        const min = counterDef?.min ?? 0;
                        const max = counterDef?.max ?? 100;
                        const percentage = max > min ? Math.min(100, Math.max(0, ((value as number) - min) / (max - min) * 100)) : 0;

                        return (
                          <div key={key} className="text-xs">
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-gray-600">{label}:</span>
                              <DebugValueInput
                                display={String(value as number)}
                                numeric
                                onCommit={(raw) => {
                                  const num = Number(raw);
                                  if (!Number.isFinite(num)) return;
                                  const ctx = engineRef.current?.getContext();
                                  if (!ctx) return;
                                  // Dotted keys are character-scoped; bare keys
                                  // go through setCounter, whose implicit-owner
                                  // routing matches how the value is read.
                                  if (ownerKey) {
                                    (ctx as any).setCharacterCounter?.(ownerKey, counterName, num);
                                  } else {
                                    ctx.setCounter(key, num);
                                  }
                                }}
                                className="w-16 font-bold"
                              />
                            </div>
                            {showMeter && (
                              orientation === 'horizontal' ? (
                                <div className="mt-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                                  <div
                                    className="h-full rounded-full transition-all duration-300"
                                    style={{
                                      width: `${percentage}%`,
                                      backgroundColor: color
                                    }}
                                  />
                                </div>
                              ) : (
                                <div className="mt-1 flex justify-center">
                                  <div className="w-3 h-16 bg-gray-200 rounded-full overflow-hidden flex flex-col-reverse">
                                    <div
                                      className="w-full rounded-full transition-all duration-300"
                                      style={{
                                        height: `${percentage}%`,
                                        backgroundColor: color
                                      }}
                                    />
                                  </div>
                                </div>
                              )
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Inventory */}
                {debugInfo.inventory && debugInfo.inventory.length > 0 && (
                  <div className="bg-white p-3 rounded-lg">
                    <div className="text-sm font-medium text-gray-600 mb-2">Inventory</div>
                    <div className="space-y-1">
                      {debugInfo.inventory.map((item: { name: string; quantity: number }) => {
                        // Look up translated displayName from character inventory definitions
                        const invDef = previewData?.characters
                          ?.flatMap(c => c.inventory || [])
                          .find((inv: any) => inv.name === item.name);
                        return (
                          <div key={item.name} className="text-xs text-gray-600 flex justify-between">
                            <span>• {invDef?.displayName || item.name}</span>
                            <span className="font-mono text-gray-500">×{item.quantity}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Timers */}
                {debugInfo.timers && Object.keys(debugInfo.timers).length > 0 && (
                  <div className="bg-white p-3 rounded-lg">
                    <div className="text-sm font-medium text-gray-600 mb-2">Timers</div>
                    <div className="space-y-1">
                      {Object.entries(debugInfo.timers).map(([key, timer]: [string, any]) => (
                        <div key={key} className="text-xs">
                          <span className="font-mono text-gray-600">{key}:</span>
                          <span className="ml-2 font-bold">{timer.value}s</span>
                          {timer.target && (
                            <span className="ml-2 text-gray-500">→ {timer.target}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Active Timers */}
                {activeTimers.length > 0 && (
                  <div className="bg-white p-3 rounded-lg">
                    <div className="text-sm font-medium text-gray-600 mb-2">Active Timers</div>
                    <div className="space-y-2">
                      {activeTimers.map((timer: any) => (
                        <div key={timer.name} className="bg-blue-50 p-2 rounded">
                          <div className="text-xs font-bold text-blue-900">{timer.name}</div>
                          <div className="text-sm font-mono text-blue-700">{timer.remainingTime}s</div>
                          {timer.targetBeat && (
                            <div className="text-xs text-blue-600">Target: {timer.targetBeat}</div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-sm text-gray-500 text-center mt-8">
                <p>Debug information will appear here when the story is running.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Controls Bar */}
      <div className="bg-gray-200 border-t px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button onClick={handleZoomOut} className="p-1.5 hover:bg-gray-300 rounded" title="Zoom Out">
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-sm font-medium w-14 text-center">{Math.round(scale * 100)}%</span>
          <button onClick={handleZoomIn} className="p-1.5 hover:bg-gray-300 rounded" title="Zoom In">
            <ZoomIn className="w-4 h-4" />
          </button>
          <div className="w-px h-5 bg-gray-400 mx-2" />
          <button
            onClick={handleFitToWindow}
            className={`p-1.5 rounded flex items-center gap-1 text-sm ${isAutoFit ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-300'}`}
            title="Fit to Window"
          >
            <Maximize2 className="w-4 h-4" />
          </button>

          {/* Phase 1 — viewport preset switcher. Auto = no override
              (stage takes design dims, fits to window). Other presets
              clamp the stage to those pixel dims so responsive layouts
              reflow as on the target device. Filtered against the
              project's orientation lock (no portrait presets in a
              landscape-locked project, and vice versa). */}
          <div className="w-px h-5 bg-gray-400 mx-2" />
          <select
            value={previewViewport?.id ?? 'auto'}
            onChange={(e) => {
              const id = e.target.value;
              if (id === 'auto') {
                setPreviewViewport(null);
                return;
              }
              const preset = VIEWPORT_PRESETS.find(p => p.id === id);
              if (preset) {
                setPreviewViewport({
                  id: preset.id,
                  width: preset.width,
                  height: preset.height,
                  label: preset.label,
                });
              }
            }}
            className="text-xs bg-gray-100 border border-gray-300 rounded px-2 py-1"
            title="Preview at a specific device size — responsive layouts reflow live"
          >
            {VIEWPORT_PRESETS.filter(p => {
              const lock = (previewData?.settings as any)?.project?.orientation;
              if (!lock || lock === 'flexible') return true;
              return p.orientation === 'auto' || p.orientation === lock;
            }).map(p => (
              <option key={p.id} value={p.id}>{p.label}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setAnimationEnabled(!animationEnabled)}
            className={`p-1.5 rounded flex items-center gap-1 text-sm ${animationEnabled ? 'hover:bg-gray-300' : 'bg-yellow-100 text-yellow-700'}`}
            title={animationEnabled ? 'Disable Text Animation' : 'Enable Text Animation'}
          >
            {animationEnabled ? <Type className="w-4 h-4" /> : <Zap className="w-4 h-4" />}
          </button>
          <button
            onClick={handleSoundToggle}
            className={`p-1.5 rounded flex items-center gap-1 text-sm ${soundEnabled ? 'hover:bg-gray-300' : 'bg-red-100 text-red-700'}`}
            title={soundEnabled ? 'Mute Sound' : 'Unmute Sound'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            onClick={handleTTSToggle}
            className={`p-1.5 rounded flex items-center gap-1 text-sm ${ttsEnabled ? 'bg-green-100 text-green-700' : 'hover:bg-gray-300'}`}
            title={ttsEnabled ? 'Disable Text-to-Speech' : 'Enable Text-to-Speech'}
          >
            <Speech className="w-4 h-4" />
          </button>
          <button
            onClick={handleSTTToggle}
            className={`p-1.5 rounded flex items-center gap-1 text-sm ${sttEnabled ? 'bg-rose-100 text-rose-700' : 'hover:bg-gray-300'}`}
            title={sttEnabled ? 'Disable Speech-to-Text' : 'Enable Speech-to-Text'}
          >
            {sttEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setInventoryVisible(prev => !prev)}
            className={`p-1.5 rounded flex items-center gap-1 text-sm ${inventoryVisible ? 'bg-indigo-100 text-indigo-700' : 'hover:bg-gray-300'}`}
            title={inventoryVisible ? 'Hide on-demand inventories (Ctrl/Cmd+I)' : 'Show on-demand inventories (Ctrl/Cmd+I)'}
          >
            <Package className="w-4 h-4" />
          </button>
          {(previewData?.settings as any)?.hudOverlays?.messageHistory && (
            <button
              onClick={() => setMessagesOpen(prev => !prev)}
              className={`p-1.5 rounded flex items-center gap-1 text-sm ${messagesOpen ? 'bg-indigo-100 text-indigo-700' : 'hover:bg-gray-300'}`}
              title={messagesOpen ? 'Close the message history' : 'Message history: the conversations played so far'}
              data-testid="pw-messages"
            >
              <MessagesSquare className="w-4 h-4" />
            </button>
          )}
          <div className="w-px h-5 bg-gray-400 mx-1" />
          <button
            onClick={() => setShowDebugPanel(!showDebugPanel)}
            className={`px-2 py-1.5 rounded flex items-center gap-1.5 text-sm font-medium ${showDebugPanel ? 'bg-purple-100 text-purple-700' : 'text-gray-600 hover:bg-gray-300'}`}
            title={showDebugPanel ? 'Hide the debug panel (state, variables, visited beats)' : 'Show the debug panel (state, variables, visited beats)'}
          >
            {showDebugPanel ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4" />}
            <span>Debug</span>
          </button>
          <div className="w-px h-5 bg-gray-400 mx-1" />
          <div className="text-xs text-gray-500">
            {isWaitingToStart ? (
              <span className="text-amber-600 font-medium">▶ {startBeatId
                ? `Ready to play from "${story?.getBeat(startBeatId)?.name || startBeatId}"`
                : 'Ready to play from the beginning'}</span>
            ) : isPaused ? (
              <span className="text-yellow-600 font-medium">⏸ PAUSED at: {currentBeat?.name || 'Unknown'}</span>
            ) : currentBeat ? (
              `${currentBeat.name} (${beatTypeLabel(currentBeat.type)})`
            ) : (
              'Ready'
            )}
          </div>
          {isWaitingToStart && (
            <div className="ml-2 text-xs text-gray-400">
              Click stage to start
            </div>
          )}
          {isPaused && !isWaitingToStart && (
            <div className="ml-2 text-xs text-gray-400">
              Press Space to resume
            </div>
          )}
        </div>
      </div>

      {/* Rejected API key — window-fixed, outside the scaled stage */}
              {aiAuthError && (
                <div
                  role="alert"
                  className="fixed top-24 left-4 z-[60] w-[min(36rem,calc(100vw-2rem))] bg-red-50 border border-red-300 text-red-800 text-sm rounded-lg shadow px-3 py-2 flex items-start gap-3"
                >
                  <div className="flex-1">
                    <div className="font-semibold">{aiAuthError.provider} rejected the API key — AI beats can't run.</div>
                    <div className="text-xs mt-0.5">
                      Each AI beat falls back (an error message, a default branch), so the story keeps going but won't
                      be what you wrote. Check the key in AI settings, then restart the preview.
                    </div>
                    <div className="text-[11px] text-red-600 mt-1 font-mono truncate" title={aiAuthError.message}>{aiAuthError.message}</div>
                  </div>
                  <button className="text-red-700 hover:text-red-900 text-xs underline" onClick={() => setAiAuthError(null)}>Dismiss</button>
                </div>
              )}
      {/* InputText Values Modal */}
      {showInputTextModal && pendingInputTextBeats.length > 0 && (
        <InputTextValuesModal
          inputTextBeats={pendingInputTextBeats}
          onConfirm={(userValues) => {
            // Merge user values into the pending preset
            if (pendingPreset) {
              const updatedVariables = { ...pendingPreset.state.variables };
              const updatedCounters = { ...pendingPreset.state.counters };

              // Apply user-entered values
              for (const beat of pendingInputTextBeats) {
                const value = userValues[beat.variableName];
                lastTypedValuesRef.current[beat.variableName] = value;
                if (beat.saveToType === 'counter') {
                  updatedCounters[beat.variableName] = typeof value === 'number' ? value : parseFloat(String(value)) || 0;
                } else {
                  updatedVariables[beat.variableName] = String(value);
                }
              }

              const updatedPreset: StatePreset = {
                ...pendingPreset,
                state: {
                  ...pendingPreset.state,
                  variables: updatedVariables,
                  counters: updatedCounters,
                },
              };

              setSelectedPreset(updatedPreset);
              typedValuesSettledRef.current = true;
              setShowInputTextModal(false);
              setPendingInputTextBeats([]);
              setPendingPreset(null);
              setIsWaitingToStart(false); // Clear the "click to preview" overlay

              // Start preview with updated preset — running when the author
              // already clicked Start, paused when they picked a path.
              const pause = !valuesDialogFromStartRef.current;
              valuesDialogFromStartRef.current = false;
              setTimeout(() => handleRestart(startBeatId || undefined, updatedPreset, pause), 50);
            }
          }}
          onUsePlaceholders={() => {
            // Use the preset as-is with placeholder values
            if (pendingPreset) {
              setSelectedPreset(pendingPreset);
              typedValuesSettledRef.current = true;
              setShowInputTextModal(false);
              setPendingInputTextBeats([]);
              setPendingPreset(null);
              setIsWaitingToStart(false); // Clear the "click to preview" overlay

              // Start preview with placeholder values
              const pause = !valuesDialogFromStartRef.current;
              valuesDialogFromStartRef.current = false;
              setTimeout(() => handleRestart(startBeatId || undefined, pendingPreset, pause), 50);
            }
          }}
          onCancel={() => {
            valuesDialogFromStartRef.current = false;
            setShowInputTextModal(false);
            setPendingInputTextBeats([]);
            setPendingPreset(null);
          }}
        />
      )}

      {/* Mock sensor panel — only when the project has location settings.
          Floats bottom-right so it doesn't interfere with story content. */}
      {hasLocationSettings && sensorService && (
        <MockSensorPanelToggle
          sensorService={sensorService}
          storyOrigin={storyOrigin}
          venueBeacons={(previewData?.settings as any)?.location?.venue?.beacons}
        />
      )}
    </div>
  );
};

/**
 * Tiny wrapper to provide a show/hide toggle for the MockSensorPanel.
 * Default-hidden so the panel doesn't impose on author attention.
 */
const MockSensorPanelToggle: React.FC<{
  sensorService: any;
  storyOrigin?: { lat: number; lng: number };
  venueBeacons?: Array<{ uuid: string; displayName?: string; x: number; y: number }>;
}> = ({ sensorService, storyOrigin, venueBeacons }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="fixed bottom-4 right-4 z-40">
      {open ? (
        <div className="w-72 shadow-xl">
          <div className="flex items-center justify-between bg-purple-700 text-white px-2 py-1 rounded-t-lg">
            <span className="text-xs font-medium">Mock Sensors (XR)</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-white/80 hover:text-white text-sm"
              aria-label="Hide mock sensor panel"
            >
              ×
            </button>
          </div>
          <div className="rounded-b-lg overflow-hidden">
            <MockSensorPanel sensorService={sensorService} storyOrigin={storyOrigin} venueBeacons={venueBeacons} />
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="bg-purple-700 text-white text-xs px-3 py-2 rounded-lg shadow hover:bg-purple-800"
        >
          📍 Mock Sensors
        </button>
      )}
    </div>
  );
};

export default PreviewWindow;
