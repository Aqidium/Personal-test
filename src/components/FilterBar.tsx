import type { ItemStatus, Priority } from '../db/stash';

export interface Filters {
  status: ItemStatus | 'all';
  tags: string[];
  priority: Priority | 'all';
  search: string;
}

interface Props {
  filters: Filters;
  onChange: (next: Filters) => void;
  availableTags: string[];
  counts: Record<ItemStatus | 'all', number>;
}

const STATUS_OPTIONS: Array<{ value: ItemStatus | 'all'; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'wishlist', label: 'Wishlist' },
  { value: 'purchased', label: 'Purchased' },
  { value: 'abandoned', label: 'Abandoned' },
];

const PRIORITY_OPTIONS: Array<{ value: Priority | 'all'; label: string }> = [
  { value: 'all', label: 'Any' },
  { value: 3, label: 'High' },
  { value: 2, label: 'Med' },
  { value: 1, label: 'Low' },
];

export function FilterBar({ filters, onChange, availableTags, counts }: Props) {
  const toggleTag = (tag: string) => {
    const next = filters.tags.includes(tag)
      ? filters.tags.filter((t) => t !== tag)
      : [...filters.tags, tag];
    onChange({ ...filters, tags: next });
  };

  return (
    <div className="mb-4 space-y-3">
      <div className="flex gap-1 overflow-x-auto rounded-lg bg-ink-900 p-1">
        {STATUS_OPTIONS.map((opt) => {
          const active = filters.status === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange({ ...filters, status: opt.value })}
              className={`flex-1 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium ${
                active
                  ? 'bg-ink-700 text-ink-50'
                  : 'text-ink-400 hover:bg-ink-800 hover:text-ink-200'
              }`}
            >
              {opt.label}
              <span className="ml-1.5 text-xs text-ink-500">{counts[opt.value]}</span>
            </button>
          );
        })}
      </div>

      <input
        type="search"
        value={filters.search}
        onChange={(e) => onChange({ ...filters, search: e.target.value })}
        placeholder="Search title, notes, tags…"
        className="w-full rounded-md border border-ink-800 bg-ink-900 px-3 py-2 text-sm placeholder:text-ink-500 focus:border-emerald-500 focus:outline-none"
      />

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-ink-500">Priority:</span>
        {PRIORITY_OPTIONS.map((opt) => {
          const active = filters.priority === opt.value;
          return (
            <button
              key={String(opt.value)}
              type="button"
              onClick={() => onChange({ ...filters, priority: opt.value })}
              className={`rounded-full px-2.5 py-1 ${
                active
                  ? 'bg-emerald-500 text-ink-950'
                  : 'bg-ink-900 text-ink-300 hover:bg-ink-800'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {availableTags.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-ink-500">Tags:</span>
          {availableTags.map((tag) => {
            const active = filters.tags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`rounded-full px-2.5 py-1 ${
                  active
                    ? 'bg-sky-500 text-ink-950'
                    : 'bg-ink-900 text-ink-300 hover:bg-ink-800'
                }`}
              >
                #{tag}
              </button>
            );
          })}
          {filters.tags.length > 0 && (
            <button
              type="button"
              onClick={() => onChange({ ...filters, tags: [] })}
              className="text-ink-500 underline-offset-2 hover:text-ink-300 hover:underline"
            >
              clear
            </button>
          )}
        </div>
      )}
    </div>
  );
}
