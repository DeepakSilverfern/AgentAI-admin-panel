import Link from 'next/link';
import { PageHeader } from '@/components/layout/page-header';
import { EmptyState } from '@/components/ui/empty-state';

export default function NotFound() {
  return (
    <>
      <PageHeader title="Not available" />
      <EmptyState>
        This page doesn’t exist or your role can’t open it. <Link href="/" className="font-semibold text-primary underline">Go to your home page</Link>
      </EmptyState>
    </>
  );
}
