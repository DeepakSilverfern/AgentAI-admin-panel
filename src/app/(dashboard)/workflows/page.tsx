import { PageHeader } from '@/components/layout/page-header';
import { requireScreen } from '@/lib/api/me';
import { canConfigureAgents } from '@/lib/auth';
import { WorkflowsView } from '@/features/automation/workflows-view';
export default async function Page(){const me=await requireScreen('workflows');return <><PageHeader title="Workflows" description="Automate API actions with approvals, schedules and signed webhooks."/><WorkflowsView canEdit={canConfigureAgents(me.roles)}/></>;}
