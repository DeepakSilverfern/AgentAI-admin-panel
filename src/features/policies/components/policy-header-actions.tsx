'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

/** "Upload policy document" and "Add policy manually", top right on every policies screen. */
export function PolicyHeaderActions() {
  const router = useRouter();
  return (
    <>
      <Button variant="primary" onClick={() => router.push('/policies/upload')}>
        Upload policy document
      </Button>
      <Button onClick={() => router.push('/policies/new')}>Add policy manually</Button>
    </>
  );
}
