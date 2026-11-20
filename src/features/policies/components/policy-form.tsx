'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import { Banner } from '@/components/ui/banner';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { FormField } from '@/components/ui/form-field';
import { FormSection } from '@/components/ui/form-section';
import { Input } from '@/components/ui/input';
import { RadioGroup } from '@/components/ui/radio-group';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { POLICY_AREAS } from '../areas';
import { formProblem, toContent, type PolicyFormValues } from '../form-values';
import type { PolicyArea, PolicyContent } from '../hooks/use-policies';
import { ParametersTable } from './parameters-table';

export type PolicyFormKind = 'new' | 'edit' | 'review';
export type PublishTarget = 'new' | `replace:${string}`;

export interface PolicyFormSubmission {
  content: PolicyContent;
  /** "What changed?" (edit only). */
  changeNote: string;
  /** Where a reviewed draft goes (review only; "new" otherwise). */
  target: PublishTarget;
}

export interface PolicyFormProps {
  /** new: manual policy. edit: next version of a published one. review: a draft the policy agent wrote. */
  kind: PolicyFormKind;
  initial: PolicyFormValues;
  title: ReactNode;
  /** Lines under the title (what happens on publish, the agent's summary). */
  intro?: ReactNode;
  /** Right side of the title row, e.g. "Read by AI". */
  headerActions?: ReactNode;
  /** Review only: the published policy this draft could replace. */
  replaceTarget?: { id: string; label: string } | null;
  /** Review only: points the agent flagged; each must be ticked before publishing. */
  questions?: string[];
  submitLabel: string;
  cancelLabel: string;
  onCancel: () => void;
  onSubmit: (s: PolicyFormSubmission) => void;
  pending?: boolean;
  /** Server-side problem from the last attempt (e.g. a {key} with no parameter). */
  error?: string | null;
}

const RULES_HINT = (
  <>
    One per line. <code className="font-mono">{'{key}'}</code> inserts a parameter’s value, so changing the number below updates every answer.
  </>
);

/** The single policy form (mockup polForm), reused for a new policy, an edit and an uploaded draft. */
export function PolicyForm({
  kind,
  initial,
  title,
  intro,
  headerActions,
  replaceTarget,
  questions = [],
  submitLabel,
  cancelLabel,
  onCancel,
  onSubmit,
  pending,
  error,
}: PolicyFormProps) {
  const [v, setV] = useState(initial);
  const [changeNote, setChangeNote] = useState('');
  const [target, setTarget] = useState<PublishTarget>(replaceTarget ? `replace:${replaceTarget.id}` : 'new');
  const [resolved, setResolved] = useState<boolean[]>(() => questions.map(() => false));
  const [problem, setProblem] = useState<string | null>(null);
  const set = <K extends keyof PolicyFormValues>(key: K, value: PolicyFormValues[K]) => setV((prev) => ({ ...prev, [key]: value }));

  function submit(e: FormEvent) {
    e.preventDefault();
    const content = toContent(v);
    // An edit's version comes from the backend (the next one after the current); never send a guess.
    if (kind === 'edit') delete content.version;
    const issue =
      formProblem(content) ??
      (kind === 'edit' && !changeNote.trim() ? 'Say what changed in this version' : null) ??
      (resolved.some((ok) => !ok) ? 'Tick each flagged point once you’ve resolved it in the rules' : null);
    setProblem(issue);
    if (!issue) onSubmit({ content, changeNote: changeNote.trim(), target: kind === 'review' ? target : 'new' });
  }

  const shown = problem ?? error ?? null;
  return (
    <Card variant="panel" highlight={kind === 'review' ? 'agent' : undefined} title={title} subtitle={intro} actions={headerActions} className="mb-4">
      <form noValidate onSubmit={submit} aria-label={kind === 'review' ? 'Review policy draft' : kind === 'edit' ? 'Edit policy' : 'New policy'}>
        <div className="mt-1.5 grid grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] gap-x-3">
          <FormField label="Title" required>
            <Input value={v.title} onChange={(e) => set('title', e.target.value)} />
          </FormField>
          <FormField label="Area">
            <Select value={v.area} onChange={(e) => set('area', e.target.value as PolicyArea)} options={POLICY_AREAS} />
          </FormField>
          <FormField label="Source document name">
            <Input value={v.documentName} onChange={(e) => set('documentName', e.target.value)} />
          </FormField>
          <FormField label="Version" hint={kind === 'edit' ? 'Set when you publish' : undefined}>
            <Input value={v.version} disabled={kind === 'edit'} onChange={(e) => set('version', e.target.value)} />
          </FormField>
          <FormField label="Effective date">
            <Input value={v.effectiveDate} placeholder="e.g. 1 Jan 2027" onChange={(e) => set('effectiveDate', e.target.value)} />
          </FormField>
        </div>

        {kind === 'review' && replaceTarget && (
          <RadioGroup
            className="mt-4"
            legend="Where should this go?"
            value={target}
            onChange={(t) => setTarget(t as PublishTarget)}
            boxed
            options={[
              {
                value: `replace:${replaceTarget.id}`,
                label: (
                  <>
                    Replace <b>{replaceTarget.label}</b> as a new version. Agents switch to it immediately.
                  </>
                ),
              },
              { value: 'new', label: 'Add as a separate policy' },
            ]}
          />
        )}

        <FormSection title="Rules residents are told" hint={RULES_HINT}>
          <Textarea
            aria-label="Rules residents are told"
            rows={Math.max(5, v.rules.split('\n').length + 1)}
            value={v.rules}
            onChange={(e) => set('rules', e.target.value)}
          />
        </FormSection>

        <FormSection title="Parameters agents use in decisions">
          <ParametersTable rows={v.parameters} onChange={(rows) => set('parameters', rows)} />
        </FormSection>

        <div className="mt-2 grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-x-3">
          <FormField label="Needs approval (one per line: situation → approver)">
            <Textarea rows={3} value={v.approvals} onChange={(e) => set('approvals', e.target.value)} />
          </FormField>
          <FormField label="Required documents (one per line)">
            <Textarea rows={3} value={v.requiredDocuments} onChange={(e) => set('requiredDocuments', e.target.value)} />
          </FormField>
        </div>
        <FormField label="Words residents might use (comma separated)">
          <Input value={v.keywords} onChange={(e) => set('keywords', e.target.value)} />
        </FormField>

        {questions.length > 0 && (
          <FormSection
            tone="agent"
            title={`The agent flagged ${questions.length} point${questions.length > 1 ? 's' : ''} to resolve before publishing`}
          >
            <div className="grid gap-1.5">
              {questions.map((q, i) => (
                <Checkbox
                  key={`${i}-${q}`}
                  label={q}
                  required
                  aria-required="true"
                  checked={resolved[i] ?? false}
                  onChange={(e) => setResolved((prev) => prev.map((ok, j) => (j === i ? e.target.checked : ok)))}
                />
              ))}
            </div>
          </FormSection>
        )}

        {kind === 'edit' && (
          <FormField label="What changed?" required className="mt-3">
            <Input value={changeNote} placeholder="e.g. Raised dog weight limit after board meeting" onChange={(e) => setChangeNote(e.target.value)} />
          </FormField>
        )}

        {shown && (
          <div className="mt-4">
            <Banner>{shown}</Banner>
          </div>
        )}
        <div className="mt-4 flex flex-wrap gap-2.5">
          <Button type="submit" variant="primary" disabled={pending}>
            {pending ? 'Publishing…' : submitLabel}
          </Button>
          <Button onClick={onCancel} disabled={pending}>
            {cancelLabel}
          </Button>
        </div>
      </form>
    </Card>
  );
}
