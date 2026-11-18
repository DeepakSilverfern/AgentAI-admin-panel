import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ComponentDemo } from './component-demo';

export const metadata: Metadata = { title: 'Components', robots: { index: false } };

/** Component demo page (dev only): every reusable component in light and dark. */
export default function ComponentsPage() {
  if (process.env.NODE_ENV === 'production' && process.env.ENABLE_COMPONENT_DEMO !== 'true') notFound();
  return <ComponentDemo />;
}
