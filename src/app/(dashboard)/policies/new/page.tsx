import type { Metadata } from 'next';
import { NewPolicyView } from '@/features/policies';

export const metadata: Metadata = { title: 'New policy' };

export default function Page() {
  return <NewPolicyView />;
}
