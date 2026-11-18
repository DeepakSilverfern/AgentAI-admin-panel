import type { Metadata } from 'next';
import { Card } from '@/components/ui/card';
import { Brand } from '@/components/layout/brand-mark';
import { LoginForm, ROLE_REFUSED_MESSAGE } from '@/features/auth/components/login-form';
import { safeNext } from '@/lib/session';

export const metadata: Metadata = { title: 'Sign in' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  return (
    <main className="grid min-h-screen place-items-center px-4 py-7">
      <div className="w-full max-w-dialog">
        <div className="mb-5.5">
          <Brand subtitle="Admin portal" />
        </div>
        <Card variant="panel">
          <h1 className="text-heading">Sign in</h1>
          <p className="mb-2 mt-1 text-small text-muted">For property admins, community managers and maintenance supervisors.</p>
          <LoginForm next={safeNext(next)} initialError={error === 'role' ? ROLE_REFUSED_MESSAGE : null} />
        </Card>
      </div>
    </main>
  );
}
