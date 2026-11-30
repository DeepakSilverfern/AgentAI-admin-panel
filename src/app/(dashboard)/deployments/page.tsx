import { PageHeader } from '@/components/layout/page-header';
import { requireScreen } from '@/lib/api/me';
import { canConfigureAgents } from '@/lib/auth';
import { DeploymentsView } from '@/features/automation/deployments-view';
export default async function Page(){const me=await requireScreen('deployments');return <><PageHeader title="Deployments" description="Choose the published agents serving residents and staff."/><DeploymentsView canEdit={canConfigureAgents(me.roles)}/></>;}
