import { Beat } from './Beat';
import type { BeatConfig, Condition, FictionalTime } from '../types';
import type { IRenderer } from '../types';
import { StoryContext } from '../engine/StoryContext';
import type { ConditionBeatParameters } from '../generated/beat-types';

export class ConditionBeat extends Beat {
  public condition: Condition;
  public conditionType: string;
  public trueTarget: string;
  public falseTarget?: string;

  // Store all possible condition parameters
  public variableName?: string;  // Canonical name for variable/counter name
  public operator?: string;
  public val?: any;
  public value?: any;  // Canonical name for comparison value
  public counter1?: string;
  public counter2?: string;
  public timer?: string;
  public inventory?: string;
  public variable?: string;
  // Inventory-specific parameters
  public item?: string;
  public character?: string;
  public checkType?: string;
  // Inventory quantity check parameters
  public quantityCheck?: boolean;
  public quantityOperator?: string;
  public quantityValue?: number | string;
  public compareSource?: 'inventory' | 'variable'; // What to compare: inventory quantity or variable value
  public compareVariable?: string; // Variable name when compareSource is 'variable'
  // VisitedBeat-specific parameter
  public beatId?: string;
  /** visitedBeat only: which record counts (see Condition.memory). */
  public memory?: 'experienced' | 'actual' | 'forgotten';
  // FictionalTime-specific parameters
  public timeYear?: number;
  public timeMonth?: number;
  public timeDay?: number;
  public timeHour?: number;
  public timeMinute?: number;
  // Mood-specific parameter (Step 4)
  public moodAxis?: 'valence' | 'arousal';
  // Sentiment-specific parameters (Step 4)
  public sentimentTarget?: string;
  public sentimentEmotion?: string;
  // Emotion-specific parameter (Step 5)
  public emotionName?: string;
  // Trait-specific parameter (Step 6) — branches on a character's static trait value.
  public traitName?: string;
  // v0.9.45 — baseline switch on mood / emotion / sentiment conditions.
  // 'literal' (or undefined) compares current value directly; 'initial'
  // compares (current - story-start value); { bookmark: name } compares
  // (current - bookmarked value). See Condition.baseline in types.
  public baseline?: 'literal' | 'initial' | { bookmark: string };
  // Goal-specific parameters (Step 8). goalId names the authored goal;
  // goalStatus is the compared status ('open' | 'met' | 'failed' |
  // 'abandoned'). The runtime reads either goalStatus directly or
  // value (string) for back-compat.
  public goalId?: string;
  public goalStatus?: 'open' | 'met' | 'failed' | 'abandoned';
  /**
   * More conditions checked together with the first one (student request,
   * 2026-10-21: "if attachedGamingChat == true OR attachedOldChat == true
   * this happens, if not that happens" — took two chained beats before).
   * `conditionsMatch` 'all' = every condition (AND), 'any' = at least one (OR).
   */
  public moreConditions: Condition[] = [];
  public conditionsMatch: 'all' | 'any' = 'all';
  // characterVariant-specific parameter — the variant id under test.
  public variantId?: string;
  // roleHolder: the cast role under test (character = who should hold it).
  public role?: string;
  // XR-condition fields (v0.9.48 / S3+).
  // gpsProximity: targetLat/Lng + radiusMeters; runtime measures
  //   haversine distance from cached SensorService location.
  // indoorProximity: beaconUuid + beaconRangeMeters; runtime reads
  //   cached beacon distance from SensorService.
  // permissionGranted: permission name (e.g. 'location' | 'beacons').
  // proximityMode discriminates 'within' vs 'outside' for both
  // proximity types.
  public targetLat?: number;
  public targetLng?: number;
  public radiusMeters?: number;
  public beaconUuid?: string;
  public beaconRangeMeters?: number;
  public permission?: string;
  public proximityMode?: 'within' | 'outside';

  constructor(config: BeatConfig & {
    conditionType?: string;
    trueTarget?: string;
    falseTarget?: string;
    parameters?: Partial<ConditionBeatParameters>;
    beatId?: string;
  } & Partial<ConditionBeatParameters>) {
    super(config);

    // Initialize from parameters if provided
    const params = config.parameters || {};

    // IMPORTANT: ASML parser stores condition data in params.condition (nested object)
    // We need to extract fields from there if present
    const conditionObj = (params as any).condition || {};

    // Get conditionType from nested condition.type OR direct params.conditionType
    this.conditionType = conditionObj.type || params.conditionType || config.conditionType || 'counter';

    // Extract trueTarget/falseTarget - support both direct values and connection objects
    // AI generates: trueConnection: { target: "beat_id" }
    // We need: trueTarget: "beat_id"
    const trueConn = (params as any).trueConnection;
    const falseConn = (params as any).falseConnection;
    this.trueTarget = params.trueTarget || config.trueTarget ||
      (trueConn ? (typeof trueConn === 'string' ? trueConn : trueConn.target) : '') || '';
    this.falseTarget = params.falseTarget || config.falseTarget ||
      (falseConn ? (typeof falseConn === 'string' ? falseConn : falseConn.target) : undefined);

    // Store individual condition parameters
    // Priority: conditionObj (from ASML) > params (direct) > config
    this.variableName = conditionObj.variableName || params.variableName || (config as any).variableName;
    this.operator = conditionObj.operator || params.operator || (config as any).operator || '==';
    this.val = conditionObj.val ?? params.val ?? (config as any).val;
    this.value = conditionObj.value ?? params.value ?? (config as any).value;
    this.counter1 = conditionObj.counter1 || params.counter1 || (config as any).counter1;
    this.counter2 = conditionObj.counter2 || params.counter2 || (config as any).counter2;
    this.timer = conditionObj.timer || params.timer || (config as any).timer;
    this.inventory = conditionObj.inventory || params.inventory || (config as any).inventory;
    this.variable = conditionObj.variable || params.variable || (config as any).variable;
    // Inventory-specific parameters
    this.item = conditionObj.item || params.item || (config as any).item;
    this.character = conditionObj.character || params.character || (config as any).character || (this.conditionType === 'inventory' ? 'player' : undefined);
    this.checkType = conditionObj.checkType || params.checkType || (config as any).checkType || (this.conditionType === 'inventory' ? 'has' : undefined);
    // Inventory quantity check parameters
    this.quantityCheck = this.checkType === 'quantity';
    this.quantityOperator = conditionObj.quantityOperator || params.quantityOperator || (config as any).quantityOperator;
    this.quantityValue = conditionObj.quantityValue ?? params.quantityValue ?? (config as any).quantityValue;
    this.compareSource = conditionObj.compareSource || (params as any).compareSource || (config as any).compareSource || 'inventory';
    this.compareVariable = conditionObj.compareVariable || (params as any).compareVariable || (config as any).compareVariable;
    // VisitedBeat-specific parameter
    this.beatId = conditionObj.beatId || params.beatId || (config as any).beatId;
    this.memory = conditionObj.memory || (params as any).memory || (config as any).memory;
    // FictionalTime-specific parameters
    this.timeYear = conditionObj.timeYear ?? params.timeYear ?? (config as any).timeYear;
    this.timeMonth = conditionObj.timeMonth ?? params.timeMonth ?? (config as any).timeMonth;
    this.timeDay = conditionObj.timeDay ?? params.timeDay ?? (config as any).timeDay;
    this.timeHour = conditionObj.timeHour ?? params.timeHour ?? (config as any).timeHour;
    this.timeMinute = conditionObj.timeMinute ?? params.timeMinute ?? (config as any).timeMinute;
    this.applyCompareTime(conditionObj, params, config);
    // Mood / sentiment parameters (Step 4)
    this.moodAxis = (conditionObj.moodAxis || (params as any).moodAxis || (config as any).moodAxis || 'valence') as 'valence' | 'arousal';
    this.sentimentTarget = conditionObj.sentimentTarget || (params as any).sentimentTarget || (config as any).sentimentTarget;
    this.sentimentEmotion = conditionObj.sentimentEmotion || (params as any).sentimentEmotion || (config as any).sentimentEmotion;
    this.emotionName = conditionObj.emotionName || (params as any).emotionName || (config as any).emotionName;
    this.traitName = conditionObj.traitName || (params as any).traitName || (config as any).traitName;
    this.baseline = conditionObj.baseline ?? (params as any).baseline ?? (config as any).baseline;
    // Goal / characterVariant / XR parameters — same conditionObj-priority
    // pattern as the other affect-stack fields above.
    this.goalId = conditionObj.goalId || (params as any).goalId || (config as any).goalId;
    this.goalStatus = conditionObj.goalStatus || (params as any).goalStatus || (config as any).goalStatus;
    this.variantId = conditionObj.variantId || (params as any).variantId || (config as any).variantId;
    this.role = conditionObj.role || (params as any).role || (config as any).role;
    this.targetLat = conditionObj.targetLat ?? (params as any).targetLat ?? (config as any).targetLat;
    this.targetLng = conditionObj.targetLng ?? (params as any).targetLng ?? (config as any).targetLng;
    this.radiusMeters = conditionObj.radiusMeters ?? (params as any).radiusMeters ?? (config as any).radiusMeters;
    this.beaconUuid = conditionObj.beaconUuid || (params as any).beaconUuid || (config as any).beaconUuid;
    this.beaconRangeMeters = conditionObj.beaconRangeMeters ?? (params as any).beaconRangeMeters ?? (config as any).beaconRangeMeters;
    this.permission = conditionObj.permission || (params as any).permission || (config as any).permission;
    this.proximityMode = conditionObj.proximityMode || (params as any).proximityMode || (config as any).proximityMode;

    this.moreConditions = ConditionBeat.readMoreConditions((params as any).moreConditions ?? (config as any).moreConditions);
    this.conditionsMatch = ((params as any).conditionsMatch ?? (config as any).conditionsMatch) === 'any' ? 'any' : 'all';

    // Build condition object based on type
    this.condition = this.buildCondition();
  }

  private static readMoreConditions(raw: unknown): Condition[] {
    if (!Array.isArray(raw)) return [];
    return raw
      .filter((c) => c && typeof c === 'object' && typeof (c as any).type === 'string')
      .map((c: any) => (c.type === 'inventory' && c.checkType === 'notHas' && c.operator !== 'not' && c.operator !== '!='
        ? { ...c, operator: 'not' }
        : c)) as Condition[];
  }
  
  private buildCondition(): Condition {
    const condition: any = {
      type: this.conditionType,
      operator: this.operator
    };

    switch (this.conditionType) {
      case 'counter':
        condition.variableName = this.variableName || this.variable;
        condition.value = this.value ?? this.val ?? 0;
        // Optional counter owner. Undefined ⇒ story-global counter
        // (unchanged); a Character ref scopes the read to that character's
        // per-character counter store.
        if (this.character) condition.character = this.character;
        break;
      case 'counterCompare':
        condition.counter1 = this.counter1;
        condition.counter2 = this.counter2;
        if (this.character) condition.character = this.character;
        break;
      case 'timer':
        condition.timer = this.timer;
        condition.value = this.value ?? this.val ?? 0;
        break;
      case 'inventory':
        condition.item = this.item;
        condition.character = this.character || 'player';
        condition.checkType = this.checkType || 'has';
        // Add quantity check fields if checkType is 'quantity'
        if (this.checkType === 'quantity') {
          condition.quantityCheck = true;
          condition.quantityOperator = this.quantityOperator || '>=';
          condition.quantityValue = this.quantityValue;
          condition.compareSource = this.compareSource || 'inventory';
          condition.compareVariable = this.compareVariable;
        }
        break;
      case 'variable':
        condition.variableName = this.variableName || this.variable;
        condition.value = this.value ?? this.val;
        break;
      case 'visitedBeat':
        condition.beatId = this.beatId || this.variableName;
        if (this.memory === 'actual' || this.memory === 'forgotten') condition.memory = this.memory;
        break;
      case 'fictionalTime':
        condition.compareTime = {
          year: this.timeYear ?? 2024,
          month: this.timeMonth ?? 1,
          day: this.timeDay ?? 1,
          hour: this.timeHour ?? 0,
          minute: this.timeMinute ?? 0,
        };
        break;
      case 'mood':
        condition.character = this.character;
        condition.moodAxis = this.moodAxis || 'valence';
        condition.value = this.value ?? this.val ?? 0;
        if (this.baseline !== undefined) condition.baseline = this.baseline;
        break;
      case 'sentiment':
        condition.character = this.character;
        condition.sentimentTarget = this.sentimentTarget;
        condition.sentimentEmotion = this.sentimentEmotion;
        condition.value = this.value ?? this.val ?? 0;
        if (this.baseline !== undefined) condition.baseline = this.baseline;
        break;
      case 'emotion':
        condition.character = this.character;
        condition.emotionName = this.emotionName;
        condition.value = this.value ?? this.val ?? 0;
        if (this.baseline !== undefined) condition.baseline = this.baseline;
        break;
      case 'trait':
        // Step 6 — branch on a character's static trait value.
        condition.character = this.character;
        condition.traitName = this.traitName;
        condition.value = this.value ?? this.val ?? 0;
        break;
      // These used to fall to the default branch, which kept only
      // variableName/value — the runtime then never saw the goal, the
      // variant or the role under test, and the check always failed.
      case 'goal':
        condition.character = this.character;
        condition.goalId = this.goalId;
        if (this.goalStatus) condition.goalStatus = this.goalStatus;
        if (this.value !== undefined) condition.value = this.value;
        break;
      case 'characterVariant':
        condition.character = this.character;
        condition.variantId = this.variantId;
        if (this.value !== undefined) condition.value = this.value;
        break;
      case 'roleHolder':
        condition.role = this.role;
        condition.character = this.character;
        // Only is / is not apply; an operator left over from another
        // condition type (">=") would make the check always false.
        condition.operator = this.operator === '!=' ? '!=' : '==';
        break;
      case 'gpsProximity':
        condition.targetLat = this.targetLat;
        condition.targetLng = this.targetLng;
        condition.radiusMeters = this.radiusMeters;
        condition.proximityMode = this.proximityMode;
        break;
      case 'indoorProximity':
        condition.beaconUuid = this.beaconUuid;
        condition.beaconRangeMeters = this.beaconRangeMeters;
        condition.proximityMode = this.proximityMode;
        break;
      case 'permissionGranted':
        condition.permissions = Array.isArray(this.permission) ? this.permission : this.permission ? [this.permission] : [];
        break;
      default:
        condition.variableName = this.variableName || this.variable;
        condition.value = this.value ?? this.val;
    }

    return condition;
  }

  /**
   * The generation prompt (and the runtime Condition type) express a
   * fictional-time check as `compareTime: {year, month, day, hour, minute}`,
   * nested in `condition` or flat in the parameters, while this beat stores
   * timeYear … timeMinute. compareTime was never read, so every generated
   * time gate fell back to 2024-01-01 00:00. Fill the fields it names that
   * no explicit time* field already set (`override`: an update's compareTime wins).
   */
  private applyCompareTime(conditionObj: any, params: any, config: any, override = false): void {
    const ct = (params as any)?.compareTime ?? conditionObj?.compareTime ?? config?.compareTime;
    if (!ct || typeof ct !== 'object') return;
    const explicit = (key: string) => (params as any)?.[key] !== undefined || conditionObj?.[key] !== undefined;
    const take = (key: 'timeYear' | 'timeMonth' | 'timeDay' | 'timeHour' | 'timeMinute', v: unknown) => {
      if (typeof v !== 'number' && !(typeof v === 'string' && v.trim() !== '' && !isNaN(Number(v)))) return;
      if (explicit(key)) return;
      if (override || this[key] === undefined) this[key] = Number(v);
    };
    take('timeYear', ct.year);
    take('timeMonth', ct.month);
    take('timeDay', ct.day);
    take('timeHour', ct.hour);
    take('timeMinute', ct.minute);
  }

  getParameters(): Record<string, any> {
    return {
      ...(this.moreConditions.length > 0 ? { moreConditions: this.moreConditions, conditionsMatch: this.conditionsMatch } : {}),
      conditionType: this.conditionType,
      condition: this.condition,
      trueTarget: this.trueTarget,
      falseTarget: this.falseTarget,
      // Canonical field names
      variableName: this.variableName,
      value: this.value,
      operator: this.operator,
      val: this.val,
      counter1: this.counter1,
      counter2: this.counter2,
      timer: this.timer,
      inventory: this.inventory,
      variable: this.variable,
      item: this.item,
      character: this.character,
      checkType: this.checkType,
      // Quantity check fields
      quantityCheck: this.quantityCheck,
      quantityOperator: this.quantityOperator,
      quantityValue: this.quantityValue,
      compareSource: this.compareSource,
      compareVariable: this.compareVariable,
      beatId: this.beatId,
      ...(this.memory ? { memory: this.memory } : {}),
      timeYear: this.timeYear,
      timeMonth: this.timeMonth,
      timeDay: this.timeDay,
      timeHour: this.timeHour,
      timeMinute: this.timeMinute,
      moodAxis: this.moodAxis,
      sentimentTarget: this.sentimentTarget,
      sentimentEmotion: this.sentimentEmotion,
      emotionName: this.emotionName,
      traitName: this.traitName,
      baseline: this.baseline,
      goalId: this.goalId,
      goalStatus: this.goalStatus,
      variantId: this.variantId,
      role: this.role,
      targetLat: this.targetLat,
      targetLng: this.targetLng,
      radiusMeters: this.radiusMeters,
      beaconUuid: this.beaconUuid,
      beaconRangeMeters: this.beaconRangeMeters,
      permission: this.permission,
      proximityMode: this.proximityMode,
    };
  }

  /**
   * Override getConnections to return connections from trueTarget/falseTarget
   * This ensures the graph visualization shows the condition branches
   */
  getConnections(): Array<{ targetId: string; label?: string; condition?: any }> {
    const connections: Array<{ targetId: string; label?: string; condition?: any }> = [];

    if (this.trueTarget) {
      connections.push({
        targetId: this.trueTarget,
        label: 'true'
      });
    }

    if (this.falseTarget) {
      connections.push({
        targetId: this.falseTarget,
        label: 'false'
      });
    }

    // Also include any base connections
    const baseConnections = super.getConnections();
    for (const conn of baseConnections) {
      if (!connections.some(c => c.targetId === conn.targetId && c.label === conn.label)) {
        connections.push(conn);
      }
    }

    return connections;
  }

  updateParameters(params: Record<string, any>): void {
    // Extract values from nested condition object if provided (used during deserialization)
    // Priority: direct params > conditionObj (direct params are from UI edits)
    const conditionObj = params.condition || {};

    // Update conditionType
    if (params.conditionType !== undefined) {
      this.conditionType = params.conditionType;
    } else if (conditionObj.type !== undefined) {
      this.conditionType = conditionObj.type;
    }

    // Update targets
    if (params.trueTarget !== undefined) this.trueTarget = params.trueTarget;
    if (params.falseTarget !== undefined) this.falseTarget = params.falseTarget;

    // Handle trueConnection/falseConnection objects (AI format)
    const trueConn = params.trueConnection;
    const falseConn = params.falseConnection;
    if (trueConn) {
      this.trueTarget = typeof trueConn === 'string' ? trueConn : trueConn.target;
    }
    if (falseConn) {
      this.falseTarget = typeof falseConn === 'string' ? falseConn : falseConn.target;
    }

    // Canonical field names - direct params take priority over conditionObj
    // This ensures UI edits (which set direct params) override deserialized values
    if (params.variableName !== undefined) {
      this.variableName = params.variableName;
    } else if (conditionObj.variableName !== undefined) {
      this.variableName = conditionObj.variableName;
    }

    if (params.value !== undefined) {
      this.value = params.value;
    } else if (conditionObj.value !== undefined) {
      this.value = conditionObj.value;
    }

    if (params.operator !== undefined) {
      this.operator = params.operator;
    } else if (conditionObj.operator !== undefined) {
      this.operator = conditionObj.operator;
    }

    if (params.val !== undefined) {
      this.val = params.val;
    } else if (conditionObj.val !== undefined) {
      this.val = conditionObj.val;
    }

    if (params.counter1 !== undefined) {
      this.counter1 = params.counter1;
    } else if (conditionObj.counter1 !== undefined) {
      this.counter1 = conditionObj.counter1;
    }

    if (params.counter2 !== undefined) {
      this.counter2 = params.counter2;
    } else if (conditionObj.counter2 !== undefined) {
      this.counter2 = conditionObj.counter2;
    }

    if (params.timer !== undefined) {
      this.timer = params.timer;
    } else if (conditionObj.timer !== undefined) {
      this.timer = conditionObj.timer;
    }

    if (params.inventory !== undefined) {
      this.inventory = params.inventory;
    } else if (conditionObj.inventory !== undefined) {
      this.inventory = conditionObj.inventory;
    }

    if (params.variable !== undefined) {
      this.variable = params.variable;
    } else if (conditionObj.variable !== undefined) {
      this.variable = conditionObj.variable;
    }

    if (params.item !== undefined) {
      this.item = params.item;
    } else if (conditionObj.item !== undefined) {
      this.item = conditionObj.item;
    }

    if (params.character !== undefined) {
      this.character = params.character;
    } else if (conditionObj.character !== undefined) {
      this.character = conditionObj.character;
    }

    if (params.checkType !== undefined) {
      this.checkType = params.checkType;
      // Update quantityCheck based on checkType
      this.quantityCheck = params.checkType === 'quantity';
    } else if (conditionObj.checkType !== undefined) {
      this.checkType = conditionObj.checkType;
      this.quantityCheck = conditionObj.checkType === 'quantity';
    }

    if (params.quantityOperator !== undefined) {
      this.quantityOperator = params.quantityOperator;
    } else if (conditionObj.quantityOperator !== undefined) {
      this.quantityOperator = conditionObj.quantityOperator;
    }

    if (params.quantityValue !== undefined) {
      this.quantityValue = params.quantityValue;
    } else if (conditionObj.quantityValue !== undefined) {
      this.quantityValue = conditionObj.quantityValue;
    }

    if ((params as any).compareSource !== undefined) {
      this.compareSource = (params as any).compareSource;
    } else if (conditionObj.compareSource !== undefined) {
      this.compareSource = conditionObj.compareSource;
    }

    if ((params as any).compareVariable !== undefined) {
      this.compareVariable = (params as any).compareVariable;
    } else if (conditionObj.compareVariable !== undefined) {
      this.compareVariable = conditionObj.compareVariable;
    }

    if (params.beatId !== undefined) {
      this.beatId = params.beatId;
    } else if (conditionObj.beatId !== undefined) {
      this.beatId = conditionObj.beatId;
    }
    if ((params as any).memory !== undefined) {
      this.memory = (params as any).memory || undefined;
    } else if (conditionObj.memory !== undefined) {
      this.memory = conditionObj.memory || undefined;
    }

    // FictionalTime parameters
    if (params.timeYear !== undefined) {
      this.timeYear = params.timeYear;
    } else if (conditionObj.timeYear !== undefined) {
      this.timeYear = conditionObj.timeYear;
    }
    if (params.timeMonth !== undefined) {
      this.timeMonth = params.timeMonth;
    } else if (conditionObj.timeMonth !== undefined) {
      this.timeMonth = conditionObj.timeMonth;
    }
    if (params.timeDay !== undefined) {
      this.timeDay = params.timeDay;
    } else if (conditionObj.timeDay !== undefined) {
      this.timeDay = conditionObj.timeDay;
    }
    if (params.timeHour !== undefined) {
      this.timeHour = params.timeHour;
    } else if (conditionObj.timeHour !== undefined) {
      this.timeHour = conditionObj.timeHour;
    }
    if (params.timeMinute !== undefined) {
      this.timeMinute = params.timeMinute;
    } else if (conditionObj.timeMinute !== undefined) {
      this.timeMinute = conditionObj.timeMinute;
    }
    this.applyCompareTime(conditionObj, params, null, true);

    // Trait parameter (Step 6)
    if (params.traitName !== undefined) {
      this.traitName = params.traitName;
    } else if (conditionObj.traitName !== undefined) {
      this.traitName = conditionObj.traitName;
    }

    // Baseline switch (v0.9.45) — null/undefined deletes the override.
    if (params.baseline !== undefined) {
      this.baseline = params.baseline;
    } else if (conditionObj.baseline !== undefined) {
      this.baseline = conditionObj.baseline;
    }

    // Affect-stack discriminator-specific fields. Pre-v0.9.51 these were
    // only set by the constructor — never persisted through updateParameters.
    // Result: AI-generated beats with sentimentTarget/sentimentEmotion at
    // top-level (post-pipeline shape) lost those fields when the App.tsx
    // beat-creation path did `addBeat()` then `beat.updateParameters(params)`.
    // The Inspector then read undefined and rendered empty fields even
    // though the saved debug clearly had the values.
    if (params.moodAxis !== undefined) {
      this.moodAxis = params.moodAxis;
    } else if (conditionObj.moodAxis !== undefined) {
      this.moodAxis = conditionObj.moodAxis;
    }
    if (params.sentimentTarget !== undefined) {
      this.sentimentTarget = params.sentimentTarget;
    } else if (conditionObj.sentimentTarget !== undefined) {
      this.sentimentTarget = conditionObj.sentimentTarget;
    }
    if (params.sentimentEmotion !== undefined) {
      this.sentimentEmotion = params.sentimentEmotion;
    } else if (conditionObj.sentimentEmotion !== undefined) {
      this.sentimentEmotion = conditionObj.sentimentEmotion;
    }
    if (params.emotionName !== undefined) {
      this.emotionName = params.emotionName;
    } else if (conditionObj.emotionName !== undefined) {
      this.emotionName = conditionObj.emotionName;
    }

    // Goal / characterVariant / XR fields — same persistence pattern.
    // Without these, AI-generated goal/variant/XR conditions silently
    // lose their fields between addBeat + updateParameters and the
    // Inspector reads back undefined.
    if (params.goalId !== undefined) {
      this.goalId = params.goalId;
    } else if (conditionObj.goalId !== undefined) {
      this.goalId = conditionObj.goalId;
    }
    if (params.goalStatus !== undefined) {
      this.goalStatus = params.goalStatus;
    } else if (conditionObj.goalStatus !== undefined) {
      this.goalStatus = conditionObj.goalStatus;
    }
    if (params.variantId !== undefined) {
      this.variantId = params.variantId;
    } else if (conditionObj.variantId !== undefined) {
      this.variantId = conditionObj.variantId;
    }
    if (params.role !== undefined) {
      this.role = params.role;
    } else if (conditionObj.role !== undefined) {
      this.role = conditionObj.role;
    }
    if (params.targetLat !== undefined) {
      this.targetLat = params.targetLat;
    } else if (conditionObj.targetLat !== undefined) {
      this.targetLat = conditionObj.targetLat;
    }
    if (params.targetLng !== undefined) {
      this.targetLng = params.targetLng;
    } else if (conditionObj.targetLng !== undefined) {
      this.targetLng = conditionObj.targetLng;
    }
    if (params.radiusMeters !== undefined) {
      this.radiusMeters = params.radiusMeters;
    } else if (conditionObj.radiusMeters !== undefined) {
      this.radiusMeters = conditionObj.radiusMeters;
    }
    if (params.beaconUuid !== undefined) {
      this.beaconUuid = params.beaconUuid;
    } else if (conditionObj.beaconUuid !== undefined) {
      this.beaconUuid = conditionObj.beaconUuid;
    }
    if (params.beaconRangeMeters !== undefined) {
      this.beaconRangeMeters = params.beaconRangeMeters;
    } else if (conditionObj.beaconRangeMeters !== undefined) {
      this.beaconRangeMeters = conditionObj.beaconRangeMeters;
    }
    if (params.permission !== undefined) {
      this.permission = params.permission;
    } else if (conditionObj.permission !== undefined) {
      this.permission = conditionObj.permission;
    }
    if (params.proximityMode !== undefined) {
      this.proximityMode = params.proximityMode;
    } else if (conditionObj.proximityMode !== undefined) {
      this.proximityMode = conditionObj.proximityMode;
    }

    // `in`, not `!== undefined`: removing the last extra condition sends undefined.
    if ('moreConditions' in params) this.moreConditions = ConditionBeat.readMoreConditions(params.moreConditions);
    if ('conditionsMatch' in params) this.conditionsMatch = params.conditionsMatch === 'any' ? 'any' : 'all';

    // Rebuild condition object from extracted canonical values
    // This ensures the condition object always reflects the extracted fields
    this.condition = this.buildCondition();
  }

  /** Every condition this beat checks: the first one, then the others. */
  getAllConditions(): Condition[] {
    return [this.condition, ...this.moreConditions];
  }

  protected async performAction(
    context: StoryContext,
    renderer: IRenderer
  ): Promise<string | null> {
    // Validate condition based on type
    let isValidCondition = false;

    switch (this.conditionType) {
      case 'counterCompare':
        isValidCondition = !!(this.counter1 && this.counter2);
        break;
      case 'timer':
        isValidCondition = !!(this.timer);
        break;
      case 'inventory':
        isValidCondition = !!(this.item);
        break;
      case 'variable':
        isValidCondition = !!(this.variable || this.variableName);
        break;
      case 'visitedBeat':
        isValidCondition = !!(this.beatId || this.variableName);
        break;
      case 'fictionalTime':
        isValidCondition = true; // Always valid - compares against current fictional time
        break;
      case 'mood':
        isValidCondition = !!this.character;
        break;
      case 'sentiment':
        isValidCondition = !!(this.character && this.sentimentTarget);
        break;
      case 'emotion':
        isValidCondition = !!(this.character && this.emotionName);
        break;
      case 'trait':
        isValidCondition = !!(this.character && this.traitName);
        break;
      case 'goal':
        isValidCondition = !!(this.character && this.goalId);
        break;
      case 'characterVariant':
        isValidCondition = !!this.character;
        break;
      case 'roleHolder':
        isValidCondition = !!(this.role && this.character);
        break;
      case 'gpsProximity':
      case 'indoorProximity':
      case 'permissionGranted':
        isValidCondition = true;
        break;
      case 'counter':
      default:
        isValidCondition = !!(this.variableName || this.variable);
    }
    
    if (!isValidCondition || this.trueTarget === '') {
      console.error(`ConditionBeat ${this.id} has invalid condition or target`);
      return this.getNextBeat(context);
    }

    try {
      const firstResult = context.checkCondition(this.condition);
      const moreResults = this.moreConditions.map((c) => context.checkCondition(c));
      const conditionResult = moreResults.length === 0
        ? firstResult
        : this.conditionsMatch === 'any'
          ? firstResult || moreResults.some(Boolean)
          : firstResult && moreResults.every(Boolean);
      
      // Build a human-readable reason for the branch decision
      const varName = this.variableName || this.variable;
      const compareValue = this.value ?? this.val;
      let reason: string;
      if (this.conditionType === 'counterCompare') {
        reason = `${this.counter1} ${this.operator} ${this.counter2} = ${conditionResult}`;
      } else if (this.conditionType === 'timer') {
        reason = `timer ${this.timer} ${this.operator} ${compareValue} = ${conditionResult}`;
      } else if (this.conditionType === 'visitedBeat') {
        reason = `visitedBeat ${this.beatId || varName} = ${conditionResult}`;
      } else if (this.conditionType === 'fictionalTime') {
        reason = `fictionalTime ${this.operator} ${this.timeDay}/${this.timeMonth}/${this.timeYear} ${this.timeHour}:${this.timeMinute} = ${conditionResult}`;
      } else if (this.conditionType === 'mood') {
        const m = context.getCharacterMood(this.character || '');
        const v = (this.moodAxis || 'valence') === 'arousal' ? m.arousal : m.valence;
        reason = `${this.character}.mood.${this.moodAxis || 'valence'} (${v.toFixed(2)}) ${this.operator} ${compareValue} = ${conditionResult}`;
      } else if (this.conditionType === 'sentiment') {
        const s = context.getSentimentTo(this.character || '', this.sentimentTarget || '', this.sentimentEmotion);
        const emotionLabel = this.sentimentEmotion ? `.${this.sentimentEmotion}` : '';
        reason = `${this.character}.sentiment[→${this.sentimentTarget}${emotionLabel}] (${s.toFixed(2)}) ${this.operator} ${compareValue} = ${conditionResult}`;
      } else if (this.conditionType === 'emotion') {
        const v = context.getCharacterEmotion(this.character || '', this.emotionName || '');
        reason = `${this.character}.emotion.${this.emotionName} (${v.toFixed(2)}) ${this.operator} ${compareValue} = ${conditionResult}`;
      } else if (this.conditionType === 'trait') {
        const characters = (context.getStory() as any)?.getCharacters?.() as
          Array<{ id?: string; traits?: Record<string, number> }> | undefined;
        const charRecord = characters?.find((c) => c?.id === this.character);
        const v = Number(charRecord?.traits?.[this.traitName || ''] ?? 0);
        reason = `${this.character}.trait.${this.traitName} (${v.toFixed(2)}) ${this.operator} ${compareValue} = ${conditionResult}`;
      } else {
        const currentValue = this.conditionType === 'counter'
          ? (this.character
              ? context.getCharacterCounter(this.character, varName || '')
              : context.getCounter(varName || ''))
          : context.getVariable(varName || '');
        const ownerTag = this.conditionType === 'counter' && this.character ? `@${this.character}` : '';
        reason = `${varName}${ownerTag} (${JSON.stringify(currentValue)}) ${this.operator} ${JSON.stringify(compareValue)} = ${conditionResult}`;
      }

      if (moreResults.length > 0) {
        const parts = this.moreConditions.map((c, i) => `${(c as any).variableName ?? (c as any).item ?? (c as any).beatId ?? c.type} = ${moreResults[i]}`);
        reason = `${reason.replace(/ = (true|false)$/, ` = ${firstResult}`)} ${this.conditionsMatch === 'any' ? 'OR' : 'AND'} ${parts.join(this.conditionsMatch === 'any' ? ' OR ' : ' AND ')} → ${conditionResult}`;
      }

      console.log(`ConditionBeat ${this.id}: ${reason}`);

      const targetId = conditionResult ? this.trueTarget : (this.falseTarget || this.getNextBeat(context));

      // Timeline-event reporting is purely diagnostic — it must NOT disrupt
      // the condition's actual return value. context.getStory() throws when
      // the context has no story attached (typical of unit tests that
      // exercise ConditionBeat in isolation). Wrap the whole block so a
      // missing story or a failing recordTimelineEvent can't cascade up to
      // the outer try/catch and replace our trueTarget / falseTarget with
      // a fallback null. The branch decision happened above; everything
      // here is just bookkeeping.
      try {
        let targetBeat: { name?: string } | undefined;
        try {
          targetBeat = targetId ? context.getStory().getBeat(targetId) : undefined;
        } catch {
          // No story set (test context) — fall through with undefined.
        }
        context.recordTimelineEvent({
          type: 'branch',
          beatId: this.id,
          beatName: this.name || this.id,
          beatType: 'condition',
          targetBeatId: targetId || undefined,
          targetBeatName: targetBeat?.name,
          reason,
        });
      } catch (timelineErr) {
        // recordTimelineEvent failure is non-fatal too. Log and continue.
        console.warn(`ConditionBeat ${this.id}: timeline event failed (non-fatal):`, timelineErr);
      }

      if (conditionResult) {
        return this.trueTarget;
      } else if (this.falseTarget) {
        return this.falseTarget;
      } else {
        // If no false target, proceed to next beat in sequence
        return this.getNextBeat(context);
      }
      
    } catch (error) {
      console.error(`Error evaluating condition in beat ${this.id}:`, error);
      return this.getNextBeat(context);
    }
  }
}
