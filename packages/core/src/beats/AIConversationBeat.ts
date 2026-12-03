/**
 * AIConversationBeat
 *
 * Real-time AI conversation with author-defined steering rules ("conversation directions").
 * Unlike AIDialogTreeBeat (pre-generated tree), each NPC response is generated fresh
 * based on full conversation history + active directions.
 *
 * Turn loop:
 * 1. Build system prompt (scenario + NPC + directions as rules)
 * 2. Generate NPC opening message
 * 3. Render NPC message (chat-scroll) + TTS
 * 4. Loop:
 *    a. Wait for player input (text + mic via renderConversationInput)
 *    b. Evaluate directions against player input
 *    c. If exit direction triggered → return exit target
 *    d. Generate NPC response with active steering
 *    e. Render NPC response + TTS
 *    f. Check maxTurns
 * 5. Fallback exit on maxTurns
 */

import { Beat } from './Beat';
import type { BeatConfig, ConversationDirection, IRenderer } from '../types';
import { StoryContext } from '../engine/StoryContext';
import { PlayerContextBuilder } from '../utils/PlayerContextBuilder';
import {
  buildConversationSystemPrompt,
  npcIdentityBlock,
  buildDirectionEvaluationPrompt,
  parseDirectionEvaluationResponse,
  collectActions,
  buildExtractionPrompt,
  DIRECTION_EVALUATION_SCHEMA,
  extractionSchema,
  normalizeReplyLength,
  type ConversationTurn,
  type ReplyLength,
} from '../utils/ConversationPromptBuilder';
import { waitForTTS, waitForReadingTime } from '../utils/ttsWait';
import { buildDossierForRef, resolveCharacterDisplayName, sceneNotesFor } from '../utils/dossier';

export interface AIConversationBeatParams {
  /** Scene description */
  scenario: string;

  /** NPC name */
  npcName: string;

  /** NPC personality traits */
  npcPersonality?: string;

  /** Include player variables in context */
  includeVariables?: boolean;

  /** Include player inventory in context */
  includeInventory?: boolean;

  /** Include visited beats in context */
  includeVisitedBeats?: boolean;

  /** Include choice history in context */
  includeChoiceHistory?: boolean;

  /** Maximum conversation turns before fallback exit */
  maxTurns?: number;

  /** Conversation directions — steering rules for the AI */
  directions: ConversationDirection[];

  /** Prompt for the NPC's closing line when maxTurns is reached (empty = end without one) */
  fallbackExitMessage?: string;
  /** Fallback exit target when maxTurns reached */
  fallbackExitTarget?: string;

  /** System instructions for the AI */
  systemInstructions?: string;

  /** Opening line for NPC (if empty, AI generates one) */
  openingLine?: string;

  /** Whether to show microphone button for voice input */
  enableVoiceInput?: boolean;

  /** Language for STT (BCP 47) */
  language?: string;

  /** Presentation style: 'chat' scrolling panel (default) or 'dialog' positioned back-and-forth */
  presentation?: 'chat' | 'dialog';

  /** How long the NPC's replies should be (default 'short') */
  replyLength?: ReplyLength;
}

export class AIConversationBeat extends Beat {
  public scenario: string;
  public npcName: string;
  public npcPersonality?: string;
  public includeVariables: boolean;
  public includeInventory: boolean;
  public includeVisitedBeats: boolean;
  public includeChoiceHistory: boolean;
  public maxTurns: number;
  public directions: ConversationDirection[];
  public fallbackExitTarget?: string;
  public fallbackExitMessage?: string;
  public systemInstructions?: string;
  public openingLine?: string;
  public enableVoiceInput: boolean;
  public language?: string;
  /** 'chat' = scrolling messaging panel (responsive); 'dialog' = positioned
   *  back-and-forth NPC dialog box + text input, one exchange at a time
   *  (fixed-canvas capable). Defaults to 'chat' for backward compatibility. */
  public presentation: 'chat' | 'dialog';
  /** How long the NPC's replies should be. A beat saved without it gets 'short'. */
  public replyLength: ReplyLength;

  constructor(config: BeatConfig & {
    parameters?: Partial<AIConversationBeatParams>;
  } & Partial<AIConversationBeatParams>) {
    super(config);
    const params = config.parameters || {};

    this.scenario = params.scenario || config.scenario || '';
    this.npcName = params.npcName || config.npcName || 'Character';
    this.npcPersonality = params.npcPersonality || config.npcPersonality;
    this.includeVariables = params.includeVariables ?? config.includeVariables ?? true;
    this.includeInventory = params.includeInventory ?? config.includeInventory ?? true;
    this.includeVisitedBeats = params.includeVisitedBeats ?? config.includeVisitedBeats ?? true;
    this.includeChoiceHistory = params.includeChoiceHistory ?? config.includeChoiceHistory ?? true;
    this.maxTurns = params.maxTurns || config.maxTurns || 10;
    const rawDirections = params.directions || config.directions || [];
    // Accept both flattened (from inspector/save) and nested (from code) formats
    this.directions = rawDirections.map((d: any) =>
      d.trigger ? d : AIConversationBeat.unflattenDirection(d)
    );
    this.fallbackExitTarget = params.fallbackExitTarget || config.fallbackExitTarget;
    this.fallbackExitMessage = params.fallbackExitMessage || (config as any).fallbackExitMessage;
    this.systemInstructions = params.systemInstructions || config.systemInstructions;
    this.openingLine = params.openingLine || config.openingLine;
    // Off unless the author switched it on: the mic only works with a
    // speech-to-text server configured, and generated stories should never
    // ship one they cannot use (Pip Walks to the Party, 2026-09-09).
    this.enableVoiceInput = params.enableVoiceInput ?? config.enableVoiceInput ?? false;
    this.language = params.language || config.language;
    this.presentation = params.presentation ?? config.presentation ?? 'chat';
    this.replyLength = normalizeReplyLength(params.replyLength ?? (config as any).replyLength);
  }

  getParameters(): Record<string, any> {
    return {
      scenario: this.scenario,
      npcName: this.npcName,
      npcPersonality: this.npcPersonality,
      includeVariables: this.includeVariables,
      includeInventory: this.includeInventory,
      includeVisitedBeats: this.includeVisitedBeats,
      includeChoiceHistory: this.includeChoiceHistory,
      maxTurns: this.maxTurns,
      // Output directions in flattened format for the schema-driven inspector
      directions: this.directions.map(d => AIConversationBeat.flattenDirection(d)),
      fallbackExitTarget: this.fallbackExitTarget,
      ...(this.fallbackExitMessage ? { fallbackExitMessage: this.fallbackExitMessage } : {}),
      systemInstructions: this.systemInstructions,
      openingLine: this.openingLine,
      enableVoiceInput: this.enableVoiceInput,
      language: this.language,
      presentation: this.presentation,
      replyLength: this.replyLength,
    };
  }

  updateParameters(params: Record<string, any>): void {
    if (params.scenario !== undefined) this.scenario = params.scenario;
    if (params.npcName !== undefined) this.npcName = params.npcName;
    if (params.npcPersonality !== undefined) this.npcPersonality = params.npcPersonality;
    if (params.includeVariables !== undefined) this.includeVariables = params.includeVariables;
    if (params.includeInventory !== undefined) this.includeInventory = params.includeInventory;
    if (params.includeVisitedBeats !== undefined) this.includeVisitedBeats = params.includeVisitedBeats;
    if (params.includeChoiceHistory !== undefined) this.includeChoiceHistory = params.includeChoiceHistory;
    if (params.maxTurns !== undefined) this.maxTurns = params.maxTurns;
    if (params.directions !== undefined) {
      // Accept both flattened (from inspector) and nested (from code/import) formats
      this.directions = params.directions.map((d: any) =>
        d.trigger ? d : AIConversationBeat.unflattenDirection(d)
      );
      this.clearConnections();
    }
    if (params.fallbackExitTarget !== undefined) this.fallbackExitTarget = params.fallbackExitTarget;
    if (params.fallbackExitMessage !== undefined) this.fallbackExitMessage = params.fallbackExitMessage;
    if (params.systemInstructions !== undefined) this.systemInstructions = params.systemInstructions;
    if (params.openingLine !== undefined) this.openingLine = params.openingLine;
    if (params.enableVoiceInput !== undefined) this.enableVoiceInput = params.enableVoiceInput;
    if (params.language !== undefined) this.language = params.language;
    if (params.presentation !== undefined) this.presentation = params.presentation;
    if (params.replyLength !== undefined) this.replyLength = normalizeReplyLength(params.replyLength);
  }

  /**
   * Convert nested ConversationDirection to flat inspector format
   */
  private static flattenDirection(d: ConversationDirection): Record<string, any> {
    // Extract variable name/value/extraction from action (may be in multi-action)
    let varName = d.action.variableName || '';
    let varValue = d.action.variableValue != null ? String(d.action.variableValue) : '';
    let extractionPrompt = d.action.extractionPrompt || '';
    if (d.action.type === 'multi' && d.action.actions) {
      const setVar = d.action.actions.find(a => a.type === 'set-variable');
      if (setVar) {
        varName = setVar.variableName || '';
        varValue = setVar.variableValue != null ? String(setVar.variableValue) : '';
        extractionPrompt = setVar.extractionPrompt || '';
      }
    }

    // Determine the primary action type (steer or exit)
    let primaryType = d.action.type;
    if (primaryType === 'multi' && d.action.actions) {
      const primary = d.action.actions.find(a => a.type === 'steer' || a.type === 'exit');
      primaryType = primary?.type || 'steer';
    }

    const flat: Record<string, any> = {
      id: d.id,
      triggerType: d.trigger.type,
      triggerNegate: d.trigger.negate ?? false,
      // Prefer the verbatim authored string so a mid-edit trailing "," / space
      // isn't normalized away on every keystroke; fall back to joining the
      // cleaned array for directions created programmatically (e.g. AI-gen).
      triggerKeywords: d.trigger.keywordsRaw ?? (d.trigger.keywords?.join(', ') || ''),
      triggerSentiment: d.trigger.sentiment || '',
      triggerTurnCount: d.trigger.turnCount,
      triggerVariableName: d.trigger.variableName || '',
      triggerVariableValue: d.trigger.variableValue != null ? String(d.trigger.variableValue) : '',
      triggerDescription: d.trigger.description || '',
      requiresVariable: d.requiresVariable || '',
      requiresVariableValue: d.requiresVariableValue != null ? String(d.requiresVariableValue) : '',
      requiresVariableNegate: d.requiresVariableNegate ?? false,
      actionType: primaryType === 'set-variable' ? 'steer' : primaryType,
      actionInstruction: d.action.instruction || (d.action.type === 'multi'
        ? d.action.actions?.find(a => a.type === 'steer')?.instruction || ''
        : ''),
      actionExitTarget: d.action.exitTarget || (d.action.type === 'multi'
        ? d.action.actions?.find(a => a.type === 'exit')?.exitTarget || ''
        : ''),
      actionExitMessage: d.action.exitMessage || (d.action.type === 'multi'
        ? d.action.actions?.find(a => a.type === 'exit')?.exitMessage || ''
        : ''),
      actionVariableName: varName,
      actionVariableValue: varValue,
      actionExtractionPrompt: extractionPrompt,
      once: d.once ?? false,
    };
    return flat;
  }

  /**
   * Deterministically evaluate a variable-check or turn-count trigger against
   * real story state. These conditions are exact, so they must NOT be delegated
   * to the LLM: the direction-evaluation prompt never includes variable values,
   * so a variable-check exit could only fire by luck. Fuzzy triggers
   * (topic-mention, sentiment, custom) are still judged by the LLM.
   */
  private static evaluateDeterministicTrigger(
    d: ConversationDirection,
    context: StoryContext,
    turnNumber: number,
  ): boolean {
    const t = d.trigger;
    let met: boolean;
    switch (t.type) {
      case 'variable': {
        const actual = context.getVariable(t.variableName || '');
        met = (t.variableValue !== undefined && t.variableValue !== '')
          ? String(actual) === String(t.variableValue)
          : !!actual;
        break;
      }
      case 'turn-count':
        met = turnNumber >= (t.turnCount ?? 0);
        break;
      default:
        met = false;
    }
    return t.negate ? !met : met;
  }

  /**
   * Whether a direction's "requires variable" guard lets it be considered.
   * No guard: always. With a value: the variable equals it (compared as
   * text). Without: the variable is set (truthy). `requiresVariableNegate`
   * inverts the result, so a direction can apply only UNTIL something has
   * happened ("wings is not set").
   */
  static guardMet(d: ConversationDirection, context: { getVariable(name: string): any }): boolean {
    if (!d.requiresVariable) return true;
    const actual = context.getVariable(d.requiresVariable);
    const met = (d.requiresVariableValue !== undefined && d.requiresVariableValue !== '')
      ? String(actual) === String(d.requiresVariableValue)
      : !!actual;
    return d.requiresVariableNegate ? !met : met;
  }

  /** Whether firing this direction ends the conversation. */
  static directionExits(d: ConversationDirection): boolean {
    return !!collectActions([d], [0]).exitTarget;
  }

  private static describeGuard(d: ConversationDirection): string {
    const hasVal = d.requiresVariableValue !== undefined && d.requiresVariableValue !== '';
    const not = d.requiresVariableNegate;
    return hasVal
      ? `${d.requiresVariable} ${not ? 'is not' : 'is'} "${d.requiresVariableValue}"`
      : `${d.requiresVariable} ${not ? 'is not set' : 'is set'}`;
  }

  /**
   * Convert flat inspector format back to nested ConversationDirection
   */
  private static unflattenDirection(flat: Record<string, any>): ConversationDirection {
    const trigger: any = { type: flat.triggerType || 'topic-mention' };
    if (flat.triggerNegate) trigger.negate = true;
    switch (trigger.type) {
      case 'topic-mention':
        // keywords = cleaned array for runtime matching; keywordsRaw = the
        // author's verbatim string so the inspector field round-trips losslessly.
        trigger.keywords = (flat.triggerKeywords || '').split(',').map((k: string) => k.trim()).filter(Boolean);
        trigger.keywordsRaw = flat.triggerKeywords || '';
        break;
      case 'sentiment':
        trigger.sentiment = flat.triggerSentiment || 'negative';
        break;
      case 'turn-count':
        trigger.turnCount = flat.triggerTurnCount || 3;
        break;
      case 'variable':
        trigger.variableName = flat.triggerVariableName || '';
        trigger.variableValue = flat.triggerVariableValue || '';
        break;
      case 'custom':
        trigger.description = flat.triggerDescription || '';
        break;
    }

    // Build action — compose multi-action if variable set alongside steer/exit
    const hasVariable = flat.actionVariableName && flat.actionVariableName.trim();
    const primaryType = flat.actionType || 'steer';

    let action: any;
    const primaryAction: any = { type: primaryType };
    if (primaryType === 'steer') {
      primaryAction.instruction = flat.actionInstruction || '';
    } else if (primaryType === 'exit') {
      primaryAction.exitTarget = flat.actionExitTarget || '';
      if (flat.actionExitMessage?.trim()) {
        primaryAction.exitMessage = flat.actionExitMessage;
      }
    }

    if (hasVariable) {
      // Compose multi-action: primary + set-variable
      const setVarAction: any = {
        type: 'set-variable',
        variableName: flat.actionVariableName,
        variableValue: flat.actionVariableValue || '',
      };
      // If extraction prompt is set, use AI extraction instead of static value
      if (flat.actionExtractionPrompt?.trim()) {
        setVarAction.extractionPrompt = flat.actionExtractionPrompt;
        delete setVarAction.variableValue; // extraction takes precedence
      }
      action = {
        type: 'multi',
        actions: [primaryAction, setVarAction],
      };
    } else {
      action = primaryAction;
    }

    const dir: ConversationDirection = {
      id: flat.id || `dir_${Date.now()}`,
      trigger,
      action,
      once: flat.once ?? false,
    };
    if (flat.requiresVariable) dir.requiresVariable = flat.requiresVariable;
    if (flat.requiresVariableValue) dir.requiresVariableValue = flat.requiresVariableValue;
    if (flat.requiresVariable && flat.requiresVariableNegate) dir.requiresVariableNegate = true;
    return dir;
  }

  /**
   * Override getConnections to derive from direction exit targets + fallback
   */
  getConnections(): Array<{ targetId: string; label?: string; condition?: any }> {
    const connections: Array<{ targetId: string; label?: string; condition?: any }> = [];
    const seenTargets = new Set<string>();

    // Add connections from exit-type directions
    for (const dir of this.directions) {
      this.collectExitTargets(dir.action, connections, seenTargets, dir);
    }

    // Add fallback exit
    if (this.fallbackExitTarget && !seenTargets.has(this.fallbackExitTarget)) {
      connections.push({
        targetId: this.fallbackExitTarget,
        label: 'fallback (max turns)',
      });
    }

    // Include base connections
    const baseConnections = super.getConnections();
    for (const conn of baseConnections) {
      if (!seenTargets.has(conn.targetId)) {
        connections.push(conn);
        seenTargets.add(conn.targetId);
      }
    }

    return connections;
  }

  private collectExitTargets(
    action: import('../types').ConversationAction,
    connections: Array<{ targetId: string; label?: string }>,
    seen: Set<string>,
    dir: ConversationDirection,
  ): void {
    if (action.type === 'exit' && action.exitTarget && !seen.has(action.exitTarget)) {
      seen.add(action.exitTarget);
      const label = dir.trigger.type === 'custom'
        ? dir.trigger.description?.slice(0, 25)
        : dir.trigger.keywords?.join(', ') || dir.trigger.type;
      connections.push({
        targetId: action.exitTarget,
        label: label ? label + (label.length >= 25 ? '...' : '') : undefined,
      });
    }
    if (action.type === 'multi' && action.actions) {
      for (const sub of action.actions) {
        this.collectExitTargets(sub, connections, seen, dir);
      }
    }
  }

  protected async performAction(
    context: StoryContext,
    renderer: IRenderer,
  ): Promise<string | null> {
    // Check if AI service is available
    const aiService = renderer.getState('aiService');
    if (!aiService || typeof aiService.generateConversationTurn !== 'function') {
      // Fall back to simple message if generateConversationTurn not implemented
      if (!aiService || typeof aiService.generateDialog !== 'function') {
        console.warn(`[AIConversationBeat ${this.id}] AI service not configured`);
        await renderer.renderText(
          'AI features require configuration. Please set up AI in settings.',
          'Continue',
          Array.from(this.locations.values()),
        );
        return this.fallbackExitTarget || this.getNextBeat(context);
      }
    }

    // Set up presentation mode. 'dialog' drives the positioned back-and-forth
    // layout (author-placed NPC box + text input, one exchange at a time, like
    // a DialogTree with a free-text reply); 'chat' (default) drives the
    // scrolling messaging panel.
    const positioned = this.presentation === 'dialog';
    renderer.setState('presentationMode', positioned ? 'positioned' : 'chat-scroll');
    renderer.setState('showAvatars', true);
    renderer.setState('currentBeatType', 'aiConversation');
    renderer.setState('responseDelay', 1.0);

    // Set player name
    const variables = context.getVariables();
    const playerName = variables.playerName || variables.name || variables.player || 'You';
    renderer.setState('playerName', playerName);

    // Clear chat history for fresh conversation
    if (renderer.clearChatHistory) {
      renderer.clearChatHistory();
    }

    // Clear any previous STT context prompt.
    // Context prompts cause Whisper to hallucinate scenario keywords into the output
    // (e.g., user says "ok let's do wings" → Whisper outputs "ok let's go. and wings. and sauces.")
    // so we deliberately leave it empty. The AI conversation handles fuzzy matching anyway.
    const sttService = renderer.getState('sttService') as any;
    if (sttService) {
      const provider = sttService.getActiveProvider?.();
      if (provider && typeof provider.setContextPrompt === 'function') {
        provider.setContextPrompt('');
      }
    }

    // Build player context
    const story = context.getStory();
    const contextBuilder = new PlayerContextBuilder(context, story);
    const playerContext = contextBuilder.buildPromptContext({
      includeVariables: this.includeVariables,
      includeInventory: this.includeInventory,
      includeHistory: this.includeVisitedBeats,
      includeChoiceHistory: this.includeChoiceHistory,
    });

    // Re-anchor dossier (Step 2 / Layer 5). When the NPC field stores a
    // canonical Character.id, build a dossier from authored description +
    // character-scoped state (counters, variables, flags) and pass it into
    // the system prompt. Mode A "rebuild every turn" — the LLM never drifts.
    // No-op when the npcName field stores a free-text name.
    const characters = (story as any)?.getCharacters?.() || [];
    // The NPC field stores a canonical Character.id when the author links a
    // defined character (so the dossier + personality auto-fill work). Resolve
    // it to a human name for everything the player/LLM sees; buildDossierForRef
    // keeps using the raw ref because it matches by id.
    // '@confidant' → whoever holds the role now; a casting made during the
    // conversation does not swap the partner mid-scene.
    const npcRef = typeof (context as any).resolveRoleRef === 'function'
      ? (context as any).resolveRoleRef(this.npcName) as string
      : this.npcName;
    const npcDisplayName = resolveCharacterDisplayName(npcRef, characters);
    const characterDossier = buildDossierForRef(npcRef, characters, context);
    // "In this scene" notes; a copy of the linked character's description
    // (what older builds put here) is dropped — the dossier already has it.
    const sceneNotes = sceneNotesFor(this.npcPersonality, npcRef, characters);

    const conversationHistory: ConversationTurn[] = [];
    const firedOnceDirections = new Set<string>();
    let turnNumber = 0;

    try {
      // Generate or use NPC opening message
      let openingText: string;
      if (this.openingLine) {
        openingText = this.processText(this.openingLine, context);
      } else {
        // Show loading for initial message
        if (renderer.renderLoading) {
          renderer.renderLoading(`${npcDisplayName} is getting ready...`, {
            spinnerType: 'dots',
          });
        }

        const systemPrompt = buildConversationSystemPrompt({
          npcName: npcDisplayName,
          npcPersonality: sceneNotes,
          characterDossier,
          scenario: this.scenario,
          playerContext,
          directions: this.directions,
          history: [],
          turnNumber: 0,
          maxTurns: this.maxTurns,
          systemInstructions: this.systemInstructions,
          replyLength: this.replyLength,
        });

        openingText = await this.generateNPCResponse(aiService, systemPrompt, []);

        if (renderer.hideLoading) {
          renderer.hideLoading();
        }
      }

      // Render NPC opening
      conversationHistory.push({ role: 'npc', text: openingText, turnNumber: 0 });
      await renderer.renderDialog(npcDisplayName, openingText, undefined, Array.from(this.locations.values()));

      // Record opening in timeline
      context.recordTimelineEvent({
        type: 'ai-output',
        beatId: this.id,
        beatName: this.name || this.id,
        beatType: 'aiConversation',
        text: `${npcDisplayName}: ${openingText}`,
      });

      // Main conversation loop
      while (turnNumber < this.maxTurns) {
        turnNumber++;

        // Wait for player input
        const playerInput = await this.getPlayerInput(renderer);
        if (!playerInput.trim()) continue; // Skip empty input

        // Record player turn
        conversationHistory.push({ role: 'player', text: playerInput, turnNumber });

        // Record player choice in context
        context.recordChoice({
          beatId: this.id,
          beatName: this.name || this.id,
          beatType: 'aiConversation',
          choiceText: playerInput,
          choiceContext: `Turn ${turnNumber} of conversation with ${npcDisplayName}`,
        });

        // Evaluate directions against player input
        const activeDirections = this.directions.filter(d => {
          if (d.once && firedOnceDirections.has(d.id)) {
            console.log(`[AIConversationBeat ${this.id}] Direction ${d.id} skipped (already fired once)`);
            return false;
          }
          // Check variable guard — filter out directions whose guard isn't met
          if (!AIConversationBeat.guardMet(d, context)) {
            console.log(`[AIConversationBeat ${this.id}] Direction ${d.id} skipped (guard: ${AIConversationBeat.describeGuard(d)}; ${d.requiresVariable}="${context.getVariable(d.requiresVariable!)}")`);
            return false;
          }
          return true;
        });

        console.log(`[AIConversationBeat ${this.id}] Active directions: ${activeDirections.length}/${this.directions.length} (${activeDirections.map(d => d.id).join(', ')})`);

        let steeringInstructions: string[] = [];
        let exitTarget: string | null = null;
        let exitMessagePrompt: string | null = null;
        const variableSets: Array<{ name: string; value: any }> = [];

        if (activeDirections.length > 0) {
          // Deterministic triggers (variable checks, turn counts) are evaluated
          // in code against real state — the LLM eval prompt has no access to
          // variable values, so delegating them made variable-check exits fire
          // only by luck. Fuzzy triggers (topic-mention, sentiment, custom) still
          // go to the LLM. Indices stay in terms of activeDirections so the
          // collectActions / once-tracking below are unchanged.
          const triggeredIndices: number[] = [];
          const fuzzyDirections: ConversationDirection[] = [];
          const fuzzyToActiveIdx: number[] = [];
          activeDirections.forEach((d, i) => {
            if (d.trigger.type === 'variable' || d.trigger.type === 'turn-count') {
              if (AIConversationBeat.evaluateDeterministicTrigger(d, context, turnNumber)) {
                triggeredIndices.push(i);
              }
            } else {
              fuzzyToActiveIdx.push(i);
              fuzzyDirections.push(d);
            }
          });

          try {
            if (fuzzyDirections.length > 0) {
              const evalPrompt = buildDirectionEvaluationPrompt(
                playerInput,
                fuzzyDirections,
                conversationHistory,
                turnNumber,
              );
              const evalResponse = await this.callAI(aiService, evalPrompt, 'Evaluate which directions triggered', DIRECTION_EVALUATION_SCHEMA);
              for (const fi of parseDirectionEvaluationResponse(evalResponse, { playerInput, directions: fuzzyDirections })) {
                const activeIdx = fuzzyToActiveIdx[fi];
                if (activeIdx !== undefined) triggeredIndices.push(activeIdx);
              }
            }

            if (triggeredIndices.length > 0) {
              const actions = collectActions(activeDirections, triggeredIndices);
              steeringInstructions = actions.steeringInstructions;
              exitTarget = actions.exitTarget;
              exitMessagePrompt = actions.exitMessage;
              variableSets.push(...actions.variableSets);

              // Resolve AI-extracted variable values
              if (actions.extractions.length > 0) {
                try {
                  const extractPrompt = buildExtractionPrompt(actions.extractions, conversationHistory);
                  const extractResponse = await this.callAI(aiService, extractPrompt, 'Extract variable values', extractionSchema(actions.extractions.map(e => e.name)));
                  const match = extractResponse.match(/\{[\s\S]*\}/);
                  if (match) {
                    const extracted = JSON.parse(match[0]);
                    for (const ext of actions.extractions) {
                      if (extracted[ext.name] != null) {
                        variableSets.push({ name: ext.name, value: extracted[ext.name] });
                        console.log(`[AIConversationBeat ${this.id}] Extracted ${ext.name} = "${extracted[ext.name]}"`);
                      }
                    }
                  }
                } catch (extractErr) {
                  console.warn(`[AIConversationBeat ${this.id}] Variable extraction failed:`, extractErr);
                }
              }

              // Mark once-only directions as fired
              for (const idx of triggeredIndices) {
                const dir = activeDirections[idx];
                if (dir?.once) firedOnceDirections.add(dir.id);
              }

              console.log(`[AIConversationBeat ${this.id}] Triggered directions (${triggeredIndices.length}): ${triggeredIndices.map(i => activeDirections[i]?.id).join(', ')}`);
            } else {
              console.log(`[AIConversationBeat ${this.id}] Triggered directions: none`);
            }
          } catch (err) {
            console.warn(`[AIConversationBeat ${this.id}] Direction evaluation failed:`, err);
            // Continue without direction steering
          }
        }

        // Apply variable sets (static + extracted)
        for (const { name, value } of variableSets) {
          context.setVariable(name, value);
          console.log(`[AIConversationBeat ${this.id}] Set variable: ${name} = "${value}"`);
        }

        // Re-evaluate: if variables changed, check if previously-guarded directions
        // are now active and should fire in the same turn.
        //
        // Not the ones that end the conversation: a direction that only became
        // active through a variable set in this turn waits for the player's
        // next message before it can exit. Otherwise a "complete, then
        // confirm" chain collapses into one turn: the message that completes
        // the order ("OK: 12 grilled wings with lemon pepper") is also read as
        // the confirmation, and the beat exits before the NPC has asked
        // (Sonnet 5.5, author's wings conversation, 2026-12-03).
        if (variableSets.length > 0 && !exitTarget) {
          const newlyActive = this.directions.filter(d => {
            if (activeDirections.includes(d)) return false;
            if (d.once && firedOnceDirections.has(d.id)) return false;
            if (!AIConversationBeat.guardMet(d, context)) return false;
            if (AIConversationBeat.directionExits(d)) {
              console.log(`[AIConversationBeat ${this.id}] Direction ${d.id} became active this turn; it can exit from the player's next message`);
              return false;
            }
            return true;
          });

          if (newlyActive.length > 0) {
            console.log(`[AIConversationBeat ${this.id}] Re-evaluating ${newlyActive.length} newly-active directions`);
            try {
              const reEvalPrompt = buildDirectionEvaluationPrompt(
                playerInput, newlyActive, conversationHistory, turnNumber,
              );
              const reEvalResponse = await this.callAI(aiService, reEvalPrompt, 'Re-evaluate directions', DIRECTION_EVALUATION_SCHEMA);
              const reTriggered = parseDirectionEvaluationResponse(reEvalResponse, { playerInput, directions: newlyActive });

              if (reTriggered.length > 0) {
                const reActions = collectActions(newlyActive, reTriggered);
                steeringInstructions.push(...reActions.steeringInstructions);
                if (reActions.exitTarget) {
                  exitTarget = reActions.exitTarget;
                  exitMessagePrompt = reActions.exitMessage;
                }

                // Handle extractions
                if (reActions.extractions.length > 0) {
                  try {
                    const extractPrompt = buildExtractionPrompt(reActions.extractions, conversationHistory);
                    const extractResponse = await this.callAI(aiService, extractPrompt, 'Extract variable values', extractionSchema(reActions.extractions.map(e => e.name)));
                    const match = extractResponse.match(/\{[\s\S]*\}/);
                    if (match) {
                      const extracted = JSON.parse(match[0]);
                      for (const ext of reActions.extractions) {
                        if (extracted[ext.name] != null) {
                          context.setVariable(ext.name, extracted[ext.name]);
                          console.log(`[AIConversationBeat ${this.id}] Extracted ${ext.name} = "${extracted[ext.name]}"`);
                        }
                      }
                    }
                  } catch (extractErr) {
                    console.warn(`[AIConversationBeat ${this.id}] Re-eval extraction failed:`, extractErr);
                  }
                }

                for (const { name, value } of reActions.variableSets) {
                  context.setVariable(name, value);
                }

                for (const idx of reTriggered) {
                  const dir = newlyActive[idx];
                  if (dir?.once) firedOnceDirections.add(dir.id);
                }
                console.log(`[AIConversationBeat ${this.id}] Re-eval triggered (${reTriggered.length}): ${reTriggered.map(i => newlyActive[i]?.id).join(', ')}`);
              }
            } catch (err) {
              console.warn(`[AIConversationBeat ${this.id}] Re-evaluation failed:`, err);
            }
          }
        }

        // Check for exit
        if (exitTarget) {
          // Generate NPC exit message if a prompt is provided
          if (exitMessagePrompt) {
            try {
              const exitSystemPrompt = `You are ${npcDisplayName}.\n\n${npcIdentityBlock(buildDossierForRef(npcRef, characters, context), sceneNotes)}\n\n` +
                `SCENARIO: ${this.scenario}\n\n` +
                `Generate a brief farewell/response that DIRECTLY acknowledges what the player just said. Instruction: ${exitMessagePrompt}\n` +
                `Keep it to 1-2 sentences. Respond in the SAME LANGUAGE as the conversation.\n` +
                `Respond with ONLY the dialog text — no JSON, no metadata, no stage directions.`;
              const exitMsg = await this.generateNPCResponse(aiService, exitSystemPrompt, conversationHistory);
              if (exitMsg.trim()) {
                conversationHistory.push({ role: 'npc', text: exitMsg, turnNumber });
                await renderer.renderDialog(npcDisplayName, exitMsg, undefined, Array.from(this.locations.values()));
                console.log(`[AIConversationBeat ${this.id}] NPC exit message: "${exitMsg.substring(0, 80)}..."`);
                await waitForTTS(renderer);
                await waitForReadingTime(renderer, exitMsg);
              }
            } catch (err) {
              console.warn(`[AIConversationBeat ${this.id}] Exit message generation failed:`, err);
            }
          }

          context.recordTimelineEvent({
            type: 'branch',
            beatId: this.id,
            beatName: this.name || this.id,
            beatType: 'aiConversation',
            targetBeatId: exitTarget,
            reason: `Direction exit triggered by player input: "${playerInput.slice(0, 50)}"`,
          });
          return exitTarget;
        }

        // Generate NPC response with active steering. Re-anchor dossier is
        // rebuilt on every turn (Mode A) so character-scoped state changes
        // (e.g. counters set by a previous direction firing) feed back into
        // the LLM's understanding of who the NPC currently is.
        const turnDossier = buildDossierForRef(npcRef, characters, context);
        const systemPrompt = buildConversationSystemPrompt({
          npcName: npcDisplayName,
          npcPersonality: sceneNotes,
          characterDossier: turnDossier,
          scenario: this.scenario,
          playerContext,
          directions: this.directions,
          history: conversationHistory,
          turnNumber,
          maxTurns: this.maxTurns,
          systemInstructions: this.systemInstructions,
          replyLength: this.replyLength,
          activeSteeringInstructions: steeringInstructions,
        });

        const npcResponse = await this.generateNPCResponse(
          aiService,
          systemPrompt,
          conversationHistory,
        );

        // Record NPC response
        conversationHistory.push({ role: 'npc', text: npcResponse, turnNumber });

        // Render NPC response
        await renderer.renderDialog(
          npcDisplayName,
          npcResponse,
          undefined,
          Array.from(this.locations.values()),
        );

        // Record in timeline
        context.recordTimelineEvent({
          type: 'ai-output',
          beatId: this.id,
          beatName: this.name || this.id,
          beatType: 'aiConversation',
          text: `${npcDisplayName}: ${npcResponse}`,
        });

        context.recordAIOutput({
          beatId: this.id,
          beatName: this.name || this.id,
          beatType: 'aiConversation',
          text: `${npcDisplayName}: ${npcResponse}`,
        });
      }

      // Max turns reached — fallback exit
      console.log(`[AIConversationBeat ${this.id}] Max turns (${this.maxTurns}) reached`);
      // A closing line, so the conversation ends instead of stopping
      // mid-exchange — the counterpart of a direction exit's exitMessage.
      if (this.fallbackExitMessage?.trim()) {
        try {
          const closingPrompt = `You are ${npcDisplayName}.\n\n${npcIdentityBlock(buildDossierForRef(npcRef, characters, context), sceneNotes)}\n\n` +
            `SCENARIO: ${this.scenario}\n\n` +
            `The conversation has to end now. Say a brief closing line that wraps it up naturally, ` +
            `consistent with everything said so far. Instruction: ${this.fallbackExitMessage}\n` +
            `Keep it to 1-2 sentences. Respond in the SAME LANGUAGE as the conversation.\n` +
            `Respond with ONLY the dialog text — no JSON, no metadata, no stage directions.`;
          const closing = await this.generateNPCResponse(aiService, closingPrompt, conversationHistory);
          if (closing.trim()) {
            conversationHistory.push({ role: 'npc', text: closing, turnNumber });
            await renderer.renderDialog(npcDisplayName, closing, undefined, Array.from(this.locations.values()));
            await waitForTTS(renderer);
            await waitForReadingTime(renderer, closing);
          }
        } catch (err) {
          console.warn(`[AIConversationBeat ${this.id}] Closing line generation failed:`, err);
        }
      }
      context.recordTimelineEvent({
        type: 'branch',
        beatId: this.id,
        beatName: this.name || this.id,
        beatType: 'aiConversation',
        targetBeatId: this.fallbackExitTarget || '',
        reason: `Max turns (${this.maxTurns}) reached`,
      });

      return this.fallbackExitTarget || this.getNextBeat(context);
    } catch (error) {
      console.error(`[AIConversationBeat ${this.id}] Error:`, error);
      await renderer.renderText(
        'An error occurred during the conversation.',
        'Continue',
        Array.from(this.locations.values()),
      );
      return this.fallbackExitTarget || this.getNextBeat(context);
    }
  }

  /**
   * Get player input via renderConversationInput or fallback to renderInputText
   */
  private async getPlayerInput(renderer: IRenderer): Promise<string> {
    if (renderer.renderConversationInput) {
      // In 'dialog' presentation the input composes with the positioned NPC
      // dialog box: pass the current speaker/line + baked locations so the
      // renderer draws a positioned box + input bar instead of the chat panel.
      const positioned = this.presentation === 'dialog';
      const dialogContext = positioned
        ? (renderer.getState('dialogContext') as { speaker?: string; text?: string } | undefined)
        : undefined;
      return renderer.renderConversationInput({
        placeholder: 'Type your response...',
        showMic: this.enableVoiceInput,
        language: this.language,
        positioned,
        speaker: dialogContext?.speaker,
        npcText: dialogContext?.text,
        locations: positioned ? Array.from(this.locations.values()) : undefined,
      });
    }

    // Fallback: use standard text input
    return renderer.renderInputText(
      '',
      'Type your response...',
      'Send',
      { required: true },
      Array.from(this.locations.values()),
    );
  }

  /**
   * Generate an NPC response using the AI service
   */
  private async generateNPCResponse(
    aiService: any,
    systemPrompt: string,
    history: ConversationTurn[],
  ): Promise<string> {
    // Use generateConversationTurn if available (purpose-built)
    if (typeof aiService.generateConversationTurn === 'function') {
      const response = await aiService.generateConversationTurn({
        systemPrompt,
        messages: history.map(t => ({
          role: t.role === 'npc' ? 'assistant' : 'user',
          content: t.text,
        })),
      });
      return typeof response === 'string' ? response : response.text || response.content || '';
    }

    // Fallback: use generateDialog with a prompt that requests a single response
    const prompt = `${systemPrompt}\n\nConversation so far:\n${history.map(t =>
      `${t.role === 'npc' ? 'NPC' : 'Player'}: ${t.text}`
    ).join('\n')}\n\nGenerate the NPC's next response. Return ONLY the dialog text.`;

    const response = await aiService.generateDialog({ prompt, format: 'text' });
    return typeof response === 'string' ? response : response.text || '';
  }

  /**
   * Generic AI call for direction evaluation etc.
   */
  private async callAI(aiService: any, prompt: string, _purpose: string, schema?: Record<string, unknown>): Promise<string> {
    if (typeof aiService.generateConversationTurn === 'function') {
      const response = await aiService.generateConversationTurn({
        systemPrompt: 'You are a conversation analyzer. Follow the instructions exactly.',
        messages: [{ role: 'user', content: prompt }],
        ...(schema ? { schema } : {}),
      });
      return typeof response === 'string' ? response : response.text || response.content || '';
    }

    // Fallback
    const response = await aiService.generateDialog({ prompt, format: 'text' });
    return typeof response === 'string' ? response : response.text || '';
  }
}
