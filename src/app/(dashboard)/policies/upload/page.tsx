import type { Metadata } from 'next';
import { DraftReview, UploadPanel } from '@/features/policies';

export const metadata: Metadata = { title: 'Upload policy document' };

export default async function Page({ searchParams }: { searchParams: Promise<{ draft?: string }> }) {
  const { draft } = await searchParams;
  return draft ? <DraftReview key={draft} draftId={draft} /> : <UploadPanel />;
}
