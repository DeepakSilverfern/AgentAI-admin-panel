import type { Metadata } from 'next';
import { EditPolicyView } from '@/features/policies';

export const metadata: Metadata = { title: 'Edit policy' };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EditPolicyView key={id} id={id} />;
}
