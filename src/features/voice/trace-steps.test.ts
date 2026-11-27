import { toolLabel, traceSteps } from './trace-steps';

describe('traceSteps', () => {
  it('maps backend stages onto the trace stages with readable text, source and failures', () => {
    expect(
      traceSteps([
        { stage: 'route', status: 'info', detail: 'Selected policy' },
        { stage: 'retrieve', tool: 'search_policies', status: 'ok', source: 'Community Handbook v3.2, §7.1' },
        { stage: 'act', tool: 'decide_approval', status: 'error', detail: 'CONFLICT' },
        { stage: 'error', status: 'error', detail: 'Approval already decided' },
      ]),
    ).toEqual([
      { stage: 'understand', text: 'Selected policy', error: false, source: null },
      { stage: 'check', text: 'Search policies', error: false, source: 'Community Handbook v3.2, §7.1' },
      { stage: 'execute', text: 'Decide approval failed (CONFLICT)', error: true, source: null },
      { stage: 'Error', text: 'Approval already decided', error: true, source: null },
    ]);
  });

  it('returns nothing for an empty trace, and labels tools', () => {
    expect(traceSteps([])).toEqual([]);
    expect(toolLabel('pause_agent')).toBe('Pause agent');
  });
});
