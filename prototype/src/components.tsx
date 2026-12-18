import type { ReactNode } from 'react';

export type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export function Status({tone = 'neutral', children}: {tone?: Tone; children: ReactNode}) {
  return <span className={`pill ${tone}`}>{children}</span>;
}

export function Metric({label, value, unit, detail, progress}: {
  label: string; value: string; unit?: string; detail: string; progress?: number;
}) {
  return <article>
    <small>{label}</small>
    <strong>{value}{unit && <> <small>{unit}</small></>}</strong>
    {progress !== undefined && <div className="progress" aria-hidden="true"><span style={{width: `${progress}%`}}/></div>}
    <span>{detail}</span>
  </article>;
}

export function EmptyState({title, children}: {title: string; children: ReactNode}) {
  return <div className="empty"><strong>{title}</strong><p>{children}</p></div>;
}
