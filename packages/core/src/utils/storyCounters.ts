/**
 * The counters a story uses by name: changed by an effect or a Set
 * Variable/Counter beat, tested in a condition, or filled by an input.
 * A story counter needs no declaration, so this walk is how the engine
 * knows that `${score}` names a counter before anything has changed it
 * (it then shows its starting value, 0 unless Story Data gives another),
 * while a misspelled `${scroe}` stays visible.
 *
 * Accepts Beat instances or plain beat data.
 */
export function storyCounterNamesUsed(beats: ReadonlyArray<any> | undefined): Set<string> {
  const names = new Set<string>();
  const add = (v: unknown) => { if (typeof v === 'string' && v.trim()) names.add(v.trim()); };
  const walk = (v: any) => {
    if (Array.isArray(v)) { v.forEach(walk); return; }
    if (!v || typeof v !== 'object') return;
    switch (v.type) {
      case 'incrementCounter':
      case 'setCounter':
        add(v.target ?? v.counter ?? v.name);
        break;
      case 'counter':
        // A condition ({ type: 'counter', variableName }) or a Set
        // Variable/Counter beat's parameters ({ type: 'counter', name }).
        add(v.variableName ?? v.counter ?? v.name ?? v.left);
        break;
      case 'counterCompare':
        add(v.counter1);
        add(v.counter2);
        break;
    }
    // Condition Check beats keep the type beside the fields.
    if (v.conditionType === 'counter') add(v.variableName ?? v.counter ?? v.left);
    if (v.conditionType === 'counterCompare') { add(v.counter1); add(v.counter2); }
    // Inputs, keypads and props that write a counter name it in `counter`.
    if (typeof v.counter === 'string') add(v.counter);
    for (const k of Object.keys(v)) walk(v[k]);
  };
  for (const beat of beats ?? []) {
    if (!beat) continue;
    const params = typeof beat.getParameters === 'function' ? beat.getParameters() : beat.parameters;
    // A Set Variable/Counter beat: its own type field says which store.
    if (beat.type === 'setVariable' && params?.type === 'counter') add(params.name ?? params.variableName);
    walk(params);
    walk(beat.connections);
    walk(beat.requires);
  }
  return names;
}
