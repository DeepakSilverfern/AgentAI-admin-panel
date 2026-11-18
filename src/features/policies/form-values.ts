import type { Policy, PolicyArea, PolicyContent } from './hooks/use-policies';

/** One editable parameter row; `id` keeps React keys stable while rows are added and removed. */
export interface ParameterRow {
  id: string;
  label: string;
  key: string;
  value: string;
  unit: string;
}

/** The policy form's state: list fields are edited as text, one entry per line (keywords comma separated). */
export interface PolicyFormValues {
  title: string;
  area: PolicyArea;
  documentName: string;
  version: string;
  effectiveDate: string;
  summary: string;
  rules: string;
  parameters: ParameterRow[];
  approvals: string;
  requiredDocuments: string;
  keywords: string;
}

let rowSeq = 0;
export function newParameterRow(p?: Partial<Omit<ParameterRow, 'id'>>): ParameterRow {
  rowSeq += 1;
  return { id: `p${rowSeq}`, label: p?.label ?? '', key: p?.key ?? '', value: p?.value ?? '', unit: p?.unit ?? '' };
}

export const EMPTY_POLICY: PolicyFormValues = {
  title: '',
  area: 'other',
  documentName: '',
  version: 'v1.0',
  effectiveDate: '',
  summary: '',
  rules: '',
  parameters: [],
  approvals: '',
  requiredDocuments: '',
  keywords: '',
};

const APPROVAL_ARROW = ' → ';

/** Form values from a published policy or a draft. Uses the rule templates, so {key} placeholders stay editable. */
export function toFormValues(p: Pick<Policy, 'title' | 'area' | 'documentName' | 'version' | 'effectiveDate' | 'summary' | 'ruleTemplates' | 'parameters' | 'approvals' | 'requiredDocuments' | 'keywords'>): PolicyFormValues {
  return {
    title: p.title,
    area: p.area,
    documentName: p.documentName,
    version: p.version,
    effectiveDate: p.effectiveDate,
    summary: p.summary,
    rules: p.ruleTemplates.join('\n'),
    parameters: p.parameters.map((x) => newParameterRow({ label: x.label, key: x.key, value: String(x.value), unit: x.unit })),
    approvals: p.approvals.map((a) => `${a.when}${APPROVAL_ARROW}${a.approver}`).join('\n'),
    requiredDocuments: p.requiredDocuments.join('\n'),
    keywords: p.keywords.join(', '),
  };
}

const lines = (text: string) =>
  text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

/** "situation → approver" (also "->" or ":"); without an approver the Property Admin decides, as in the mockup. */
function parseApproval(line: string) {
  const [when = '', ...rest] = line.split(/\s*(?:→|->|:)\s*/);
  return { when: when.trim(), approver: rest.join(' ').trim() || 'Property Admin' };
}

/** The request body for the backend. It validates rules against parameter keys and returns any problem. */
export function toContent(v: PolicyFormValues): PolicyContent {
  const title = v.title.trim();
  return {
    title,
    area: v.area,
    documentName: v.documentName.trim() || title,
    version: v.version.trim() || undefined,
    effectiveDate: v.effectiveDate.trim(),
    summary: v.summary.trim(),
    rules: lines(v.rules),
    parameters: v.parameters
      .filter((p) => p.label.trim() || p.key.trim() || p.value.trim())
      .map((p) => ({ label: p.label.trim(), key: p.key.trim(), value: Number(p.value), unit: p.unit.trim() })),
    approvals: lines(v.approvals).map(parseApproval),
    requiredDocuments: lines(v.requiredDocuments),
    keywords: v.keywords
      .split(',')
      .map((k) => k.trim().toLowerCase())
      .filter(Boolean),
  };
}

/** Problems to fix before sending, phrased like the mockup's toasts. Null when the form can be sent. */
export function formProblem(content: PolicyContent): string | null {
  if (!content.title) return 'Give the policy a title';
  if (!content.rules.length) return 'Add at least one rule';
  const p = content.parameters ?? [];
  if (p.some((x) => !x.key || !x.label)) return 'Give each parameter a label and a key';
  if (p.some((x) => !Number.isFinite(x.value))) return 'Each parameter needs a number';
  return null;
}
