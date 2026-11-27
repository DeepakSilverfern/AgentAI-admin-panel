import type { ReactNode } from 'react';

export interface PageHeaderProps {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}

/** Page title block (mockup .ptitle): 26/800 title, muted line, actions aligned to the bottom right. */
export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className="mb-4.5 flex flex-wrap items-end justify-between gap-3.5">
      <div className="min-w-0">
        <h1 className="text-display font-extrabold bar:text-[22px]">{title}</h1>
        {description && <p className="mt-1 text-ui text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
