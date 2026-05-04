interface Props {
  title: string;
  hint?: string;
}

export function EmptyState({ title, hint }: Props) {
  return (
    <div className="rounded-xl border border-dashed border-ink-800 bg-ink-900/40 px-6 py-12 text-center">
      <p className="text-base font-medium text-ink-200">{title}</p>
      {hint && <p className="mt-1 text-sm text-ink-400">{hint}</p>}
    </div>
  );
}
