import { PageHeader } from '@/components/layout/page-header';
import { requireScreen } from '@/lib/api/me';
import { canConfigureAgents } from '@/lib/auth';
import { ConnectionsView } from '@/features/connections/connections-view';
export default async function ConnectionsPage(){const me=await requireScreen('connections');return <><PageHeader title="Connections" description="Connect your services and choose the APIs agents may use."/><ConnectionsView canEdit={canConfigureAgents(me.roles)}/></>;}
