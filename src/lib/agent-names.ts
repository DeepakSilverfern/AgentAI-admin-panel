/**
 * Display names for agent ids the resident-backend returns (approval.agent, action.agent).
 * Copy only, mirroring the backend's AGENT_NAMES; unknown ids fall back to the raw id.
 */
const SHORT: Record<string, string> = {
  orchestrator: 'Orchestrator',
  onboarding: 'Onboarding',
  maintenance: 'Maintenance',
  visitor: 'Visitor & access',
  support: 'Community support',
  workorder: 'Work order',
  policy: 'Policy',
  voice: 'Voice',
};

/** Agent ids that can appear on audit rows, for filters. */
export const AGENT_IDS = Object.keys(SHORT);

export function agentShortName(id: string): string {
  return SHORT[id] ?? id;
}
