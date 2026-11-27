'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { AccountMenu } from '@/components/layout/account-menu';
import { Brand } from '@/components/layout/brand-mark';
import { PageHeader } from '@/components/layout/page-header';
import { PropertySwitcher } from '@/components/layout/property-switcher';
import { SidebarNav } from '@/components/layout/sidebar-nav';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { LiveCountBadge } from '@/components/shared/live-count-badge';
import { MoveInCard } from '@/components/shared/move-in-card';
import { OccupancyPill } from '@/components/shared/occupancy-pill';
import { RequestsTable } from '@/components/shared/requests-table';
import {
  Accordion,
  AccordionItem,
  AgentPill,
  AgentTrace,
  Banner,
  BulletList,
  Button,
  Card,
  CardGrid,
  Checkbox,
  Chip,
  ChipGroup,
  ConfirmDialog,
  DataTable,
  Dialog,
  EmptyState,
  FeedItem,
  FileUpload,
  FormField,
  FormSection,
  Input,
  KeyValueList,
  Kpi,
  KpiGrid,
  List,
  ListItem,
  Pill,
  RadioGroup,
  Select,
  Skeleton,
  StatusIcon,
  TextLink,
  Textarea,
  Toast,
  type DataTableColumn,
} from '@/components/ui';
import { AiOrb } from '@/components/voice/ai-orb';
import { MicButton } from '@/components/voice/mic-button';
import { MuteToggle } from '@/components/voice/mute-toggle';
import { PlayButton } from '@/components/voice/play-button';
import { VoiceAssistant, type VoiceState } from '@/components/voice/voice-assistant';

const TRACE = [
  { stage: 'understand', text: 'Resident asked to register a 30 kg golden retriever for A-1204.' },
  { stage: 'check', text: 'Community Handbook v3.2 §7.1 allows dogs up to 25 kg.' },
  { stage: 'decide', text: 'Above the limit, so an exception is needed. Agents can’t approve exceptions.' },
  { stage: 'execute', text: 'Created approval APR-2423 for the Property Admin.' },
  { stage: 'follow_through', text: 'Told the resident the admin will decide and they’ll be notified.' },
];

type WorkOrder = { id: string; title: string; where: string; tech: string; priority: string; status: string; sla: string; overdue?: boolean };
const WORK_ORDERS: WorkOrder[] = [
  { id: 'MNT-2379', title: 'Kitchen tap leaking under sink', where: 'B-0807', tech: 'Joseph Mensah', priority: 'P3', status: 'Assigned', sla: 'Overdue by 2 h', overdue: true },
  { id: 'MNT-2381', title: 'Corridor lights out near lift lobby', where: 'Tower B, floor 9', tech: 'Hassan Ali', priority: 'P2', status: 'In progress', sla: 'Due in 3 h' },
  { id: 'MNT-2401', title: 'Water flooding bathroom', where: 'A-1204', tech: 'Ravi Kumar', priority: 'P1', status: 'En route', sla: 'Due in 25 min' },
];
const WO_COLUMNS: DataTableColumn<WorkOrder>[] = [
  { key: 'id', header: 'Work order', cell: (w) => <b>{w.id}</b> },
  { key: 'title', header: 'Issue', cell: (w) => w.title },
  { key: 'where', header: 'Where', cell: (w) => w.where },
  { key: 'tech', header: 'Technician', cell: (w) => w.tech },
  { key: 'priority', header: 'Priority', cell: (w) => <Pill tone={w.priority === 'P1' ? 'danger' : 'neutral'}>{w.priority}</Pill> },
  { key: 'status', header: 'Status', cell: (w) => w.status },
  { key: 'sla', header: 'SLA', className: 'whitespace-nowrap text-small', cell: (w) => <span className={w.overdue ? 'text-danger' : undefined}>{w.sla}</span> },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-7">
      <h2 className="mb-2.5 text-section">{title}</h2>
      {children}
    </section>
  );
}

/** Live trace that steps through the five stages, then finishes, then restarts. */
function useLiveTrace() {
  const [n, setN] = useState(1);
  useEffect(() => {
    const t = setInterval(() => setN((x) => (x >= 7 ? 1 : x + 1)), 1200);
    return () => clearInterval(t);
  }, []);
  return { steps: TRACE.slice(0, Math.min(n, 5)), live: n <= 5 };
}

function Showcase({ scope }: { scope: 'light' | 'dark' }) {
  const [dialog, setDialog] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [target, setTarget] = useState('replace');
  const [muted, setMuted] = useState(false);
  const [files, setFiles] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const trace = useLiveTrace();

  return (
    <div data-theme-scope={scope} className="min-w-0 rounded-panel border border-line p-5.5">
      <p className="mb-4 text-label font-semibold uppercase text-muted">{scope} theme</p>

      <Section title="Brand and top bar controls">
        <div className="flex flex-wrap items-center gap-2">
          <Brand subtitle="Admin portal" />
          <PropertySwitcher
            properties={[
              { id: 'p1', name: 'Marina Crest Residences' },
              { id: 'p2', name: 'Palm View Towers' },
            ]}
            currentId="p1"
            onChange={() => {}}
          />
          <ThemeToggle theme={scope} onToggle={() => {}} />
          <MuteToggle muted={muted} onToggle={() => setMuted((m) => !m)} />
          <AccountMenu name="Property Admin" detail="Marina Crest Residences" portalLabel="Admin portal" onSignOut={() => {}} />
        </div>
      </Section>

      <Section title="Sidebar navigation">
        <div className="h-[560px] max-w-nav overflow-hidden rounded-card">
          <SidebarNav
            heading="Marina Crest Residences"
            currentHref="/"
            user={{ name: 'Property Admin', detail: 'Marina Crest Residences', onSignOut: () => {} }}
            items={[
              { href: '/', label: 'Dashboard', icon: 'dashboard' },
              { href: '/agents', label: 'AI Agent Centre', icon: 'agents' },
              { href: '/approvals', label: 'Approvals', icon: 'approvals', count: 3 },
              { href: '/maintenance', label: 'Maintenance', icon: 'maintenance' },
            ]}
          />
        </div>
      </Section>

      <Section title="Page header">
        <PageHeader
          title="Maintenance"
          description="Work orders, technicians and SLAs."
          actions={<Button variant="primary">Which tasks are at risk today?</Button>}
        />
      </Section>

      <Section title="Buttons">
        <div className="flex flex-wrap items-center gap-2">
          <Button>Review</Button>
          <Button variant="primary">Publish policy</Button>
          <Button variant="success">Approve</Button>
          <Button variant="danger">Reject</Button>
          <Button variant="ghost">Ghost</Button>
          <Button disabled>Disabled</Button>
          <Button size="sm">View actions</Button>
          <Button size="sm" variant="primary">
            Resume agent
          </Button>
        </div>
      </Section>

      <Section title="Pills and count">
        <div className="flex flex-wrap items-center gap-2">
          <Pill>P3</Pill>
          <Pill tone="info">Read by AI</Pill>
          <Pill tone="success">Active</Pill>
          <Pill tone="danger">Overdue by 2 h</Pill>
          <Pill tone="warning">Due in 3 h</Pill>
          <Pill tone="agent">Visitor &amp; access</Pill>
          <AgentPill agent="Policy" suffix />
          <Pill tone="sample">Sample</Pill>
          <LiveCountBadge count={3} label="waiting" />
        </div>
      </Section>

      <Section title="KPIs">
        <KpiGrid>
          <Kpi value={10} label="Open requests" />
          <Kpi value={3} label="Work orders at SLA risk" alert />
          <Kpi value="93%" label="Within SLA, last 30 days" sample />
        </KpiGrid>
      </Section>

      <Section title="Cards">
        <div className="grid gap-3">
          <Card variant="panel" title="Waiting for your decision">
            <div className="flex items-start gap-2.5">
              <div className="flex-1">
                <b>Golden retriever above weight limit</b>
                <div className="text-small text-muted">Pet policy exception · A-1204 · from Policy agent</div>
              </div>
              <Button size="sm">Review</Button>
            </div>
          </Card>
          <Card title="Maintenance & Repair" actions={<Pill tone="success">Active</Pill>}>
            <p className="text-small text-muted">1 actions today · 512 handled in 30 days</p>
          </Card>
          <Card inactive title="Visitor & Access Management" actions={<Pill tone="danger">Paused</Pill>}>
            <p className="text-small text-muted">Requests go to the concierge desk while paused.</p>
          </Card>
          <Card variant="panel" highlight="agent" title={<><AgentPill agent="Work order agent" /> Tasks at risk today</>}>
            <p className="text-small text-muted">Based on open work orders, SLA deadlines, technician workload and repeat visits.</p>
          </Card>
        </div>
      </Section>

      <Section title="Accordion and bullets">
        <Accordion>
          <AccordionItem title="Pet policy" trailing={<Pill tone="success">Published v3.2</Pill>} open onToggle={() => {}}>
            <BulletList label="Rules of Pet policy" items={['Up to 2 pets per apartment.', 'Dogs stay on a leash in common areas.']} />
          </AccordionItem>
          <AccordionItem title="Parking rules" trailing={<Pill tone="success">Published v1.8</Pill>} open={false} onToggle={() => {}}>
            <p>Collapsed</p>
          </AccordionItem>
        </Accordion>
      </Section>

      <Section title="Lists and panel grid">
        <CardGrid>
          <Card variant="panel" title="Waiting for your decision">
            <List>
              <ListItem
                title="Replace balcony floor tiles"
                meta="Renovation · Daniel Okafor (Owner) · from Community support agent"
                trailing={<Button size="sm">Review</Button>}
              />
              <ListItem title="Leaking kitchen tap" meta="WO-1043 · A-1204 · Hassan Ali" trailing={<Pill tone="danger">Overdue by 20 min</Pill>} />
            </List>
          </Card>
          <Card variant="panel" highlight="agent" title={<><AgentPill agent="Work order" suffix /> Tasks at risk today</>}>
            <List>
              <ListItem
                leading={<StatusIcon tone="blocked" label="At risk" />}
                plain
                title="MNT-2379 Kitchen tap leaking under sink (B-0807)"
                meta="Overdue. Reassign to someone with capacity or call the resident to rebook."
              />
              <ListItem leading={<StatusIcon tone="done" label="Done" />} plain title="MNT-2442 Split AC not cooling" meta="Closed after resident confirmation." />
            </List>
          </Card>
          <Card title="Golden retriever above weight limit" subtitle="APR-2423 · Pet policy exception · A-1204 · Aisha Rahman (Tenant)" actions={<Pill tone="agent">Pending</Pill>}>
            <KeyValueList
              label="Approval details"
              items={[
                ['Pet', 'Golden retriever, about 30 kg'],
                ['Rule', 'Dogs up to 25 kg without exception'],
                ['AI note', 'Not a restricted breed. Documents complete.'],
              ]}
            />
          </Card>
          <Card variant="panel" title="Live agent activity">
            <List>
              <FeedItem tag={<AgentPill agent="Policy" />} time="5 min ago" dateTime="2026-11-18T08:00:00.000Z" meta="Source: Community Handbook v3.2, §7.1">
                Answered a resident request
              </FeedItem>
            </List>
          </Card>
        </CardGrid>
      </Section>

      <Section title="Units and residents">
        <div className="flex flex-wrap items-center gap-2">
          <OccupancyPill status="Occupied" />
          <OccupancyPill status="Moving in" />
          <OccupancyPill status="Vacant" />
          <TextLink href="/dev/components">Unit A-1204</TextLink>
          <TextLink href="/dev/components" newTab>
            Tenancy contract.pdf
          </TextLink>
        </div>
        <div className="mt-3 grid gap-3">
          <RequestsTable
            caption="Demo requests"
            requests={[
              { id: 'd1', source: 'case', reference: 'SRQ-1106', type: 'Noise', title: 'Noise complaint after quiet hours', status: 'With community manager', priority: 'P3', isOpen: true, unitCode: 'A-0702', createdAt: '2026-11-17T10:00:00.000Z' },
              { id: 'd2', source: 'work_order', reference: 'MNT-2370', type: 'Plumbing', title: 'Shower mixer replaced', status: 'Closed', priority: 'P3', isOpen: false, unitCode: 'A-0702', createdAt: '2026-11-10T08:00:00.000Z' },
            ]}
          />
          <MoveInCard
            moveIn={{ id: 'dm', reference: 'MOV-301', residentName: 'Chen Wei', slotLabel: 'Sat, 08:00–11:00', status: 'Confirmed', scheduledAt: null,
              tasks: [{ id: 't1', title: 'Reserve Tower B service lift', owner: 'Agent', isDone: true }, { id: 't2', title: 'Fit lift protection panels', owner: 'Housekeeping', isDone: false }] }}
          />
        </div>
      </Section>

      <Section title="Agent trace">
        <Card>
          <p className="mb-2 text-label font-semibold text-muted">Live (cycles through the stages)</p>
          <AgentTrace steps={trace.steps} source="Community Handbook v3.2, §7.1" live={trace.live} />
          <p className="mb-2 mt-3 text-label font-semibold text-muted">Done</p>
          <AgentTrace steps={TRACE} source="Community Handbook v3.2, §7.1" live={false} />
          <p className="mb-2 mt-3 text-label font-semibold text-muted">Handed off after Check</p>
          <AgentTrace steps={TRACE.slice(0, 2)} live={false} />
        </Card>
      </Section>

      <Section title="Chips">
        <ChipGroup>
          <Chip>What’s waiting for me?</Chip>
          <Chip>Approve the pet exception</Chip>
          <Chip solid>Approve all</Chip>
        </ChipGroup>
      </Section>

      <Section title="Banners">
        <Banner>Emergency MNT-2401: Water flooding bathroom, A-1204. Ravi Kumar on the way, due in 25 min.</Banner>
        <Banner tone="agent" action={<Button size="sm">Reassign to Hassan Ali</Button>}>
          Missed visit MNT-2379: Joseph Mensah didn’t arrive for B-0807. Resident has been told and offered options.
        </Banner>
      </Section>

      <Section title="Data table">
        <DataTable caption="Work orders" columns={WO_COLUMNS} rows={WORK_ORDERS} rowKey={(w) => w.id} />
        <div className="mt-3">
          <DataTable caption="Audit log" columns={WO_COLUMNS} rows={[]} rowKey={(w) => w.id} empty="No actions yet." />
        </div>
      </Section>

      <Section title="Form controls">
        <Card>
          <div className="grid gap-x-3 sm:grid-cols-2">
            <FormField label="Title">
              <Input defaultValue="Pet policy" />
            </FormField>
            <FormField label="Area">
              <Select
                defaultValue="pet"
                options={[
                  { value: 'pet', label: 'Pets' },
                  { value: 'parking', label: 'Parking' },
                  { value: 'renovation', label: 'Renovation' },
                ]}
              />
            </FormField>
            <FormField label="Effective date" hint="Shown to residents with the rule.">
              <Input placeholder="e.g. 1 Jan 2027" />
            </FormField>
            <FormField label="Version" error="Enter a version, for example v3.3">
              <Input />
            </FormField>
          </div>
          <FormField label="Rules residents are told">
            <Textarea rows={3} defaultValue={'Residents may keep up to 2 pets per apartment.\nDogs weighing up to {petMaxKg} kg are permitted.'} />
          </FormField>
          <div className="mt-3 grid gap-1.5">
            <Checkbox label="Weight limit confirmed with the board" />
            <Checkbox boxed label="Add as a separate policy" description="Agents start using it as soon as you publish." />
            <Checkbox label="Disabled option" disabled />
          </div>
          <FormSection title="The agent flagged 1 point to resolve before publishing" tone="agent">
            <Checkbox label="“Larger pets may be subject to an additional deposit.” is not specific. Confirm the amount before agents use it." />
          </FormSection>
          <RadioGroup
            className="mt-3"
            legend="Where should this go?"
            value={target}
            onChange={setTarget}
            boxed
            options={[
              { value: 'replace', label: 'Replace Pet policy v3.2 as a new version. Agents switch to it immediately.' },
              { value: 'new', label: 'Add as a separate policy' },
            ]}
          />
        </Card>
      </Section>

      <Section title="File upload">
        <FileUpload
          label="Choose a file (TXT, Markdown, Word or PDF)"
          accept=".txt,.md,.docx,.pdf,text/plain"
          onFiles={(f) => setFiles(f.map((x) => x.name).join(', '))}
          status={files ? `Selected ${files}` : null}
        />
      </Section>

      <Section title="Empty state and skeleton">
        <EmptyState>Nothing waiting.</EmptyState>
        <div className="mt-3 grid gap-2" role="status" aria-label="Loading">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-mark w-1/2" />
        </div>
      </Section>

      <Section title="Voice">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <AiOrb />
          <AiOrb state="listening" />
          <MicButton floating={false} listening={listening} onClick={() => setListening((l) => !l)} />
          <PlayButton playing={playing} onToggle={() => setPlaying((p) => !p)} />
        </div>
        <VoiceAssistant
          floating={false}
          portalLabel="Admin portal"
          contextLabel="Approvals, agents, maintenance and policies"
          state={voiceState}
          heard="Approve the pet exception"
          reply="Approve APR-2423, golden retriever above weight limit for A-1204? Say yes or no."
          replyAgent="Policy agent"
          replySteps={[
            { stage: 'understand', text: 'Approve an exception' },
            { stage: 'check', text: 'Find approval', source: 'Community Handbook v3.2, §7.1' },
            { stage: 'decide', text: 'Needs your spoken yes' },
          ]}
          confirmPrompt="Approve APR-2423?"
          canSpeak
          suggestions={['What’s waiting for me?', 'Approve the pet exception', 'Pause the visitor agent']}
          muted={muted}
          onToggleMute={() => setMuted((m) => !m)}
          canPlay
          replyPlaying={playing}
          onToggleReplyPlay={() => setPlaying((p) => !p)}
          onClose={() => {}}
          onMic={() => setVoiceState((v) => (v === 'listening' ? 'idle' : 'listening'))}
          onCommand={() => {}}
        />
      </Section>

      <Section title="Dialogs and toast">
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setDialog(true)}>Open dialog</Button>
          <Button variant="danger" onClick={() => setConfirm(true)}>
            Open confirm dialog
          </Button>
          <Button onClick={() => setToast('Approved APR-2423')}>Show toast</Button>
        </div>
        <Dialog
          open={dialog}
          onClose={() => setDialog(false)}
          title="Pause the visitor agent?"
          description="Visitor requests go to the concierge desk until you resume it."
          footer={
            <>
              <Button onClick={() => setDialog(false)}>Cancel</Button>
              <Button variant="primary" onClick={() => setDialog(false)}>
                Pause agent
              </Button>
            </>
          }
        />
        <ConfirmDialog
          open={confirm}
          title="Reject this request?"
          message="The resident is told it was rejected. This can’t be undone."
          confirmLabel="Reject"
          onConfirm={() => setConfirm(false)}
          onCancel={() => setConfirm(false)}
        />
        <Toast message={toast} onDismiss={() => setToast(null)} />
      </Section>
    </div>
  );
}

export function ComponentDemo() {
  return (
    <main className="mx-auto max-w-page px-5 py-5.5">
      <PageHeader title="Components" description="Every reusable component, in light and dark. Dev only." />
      <div className="grid items-start gap-5.5 wide:grid-cols-2">
        <Showcase scope="light" />
        <Showcase scope="dark" />
      </div>
    </main>
  );
}
