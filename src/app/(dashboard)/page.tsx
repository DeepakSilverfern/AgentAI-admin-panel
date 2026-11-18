import { redirect } from 'next/navigation';
import { PageHeader } from '@/components/layout/page-header';
import { DashboardView } from '@/features/dashboard';
import { getMe } from '@/lib/api/me';
import { canSee, homeScreen } from '@/lib/auth';

export default async function DashboardPage() {
  const me = await getMe();
  if (!canSee(me.roles, 'dashboard')) redirect(`/${homeScreen(me.roles) ?? 'login'}`);
  return (
    <>
      <PageHeader title="Community overview" description="Live counts update as you use the other interfaces." />
      <DashboardView />
    </>
  );
}
