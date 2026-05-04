import { useState } from 'react';
import type { Item } from '../db/stash';
import { deleteItem, setStatus } from '../db/stash';
import { formatDate, formatPrice, tryParseHostname } from '../lib/format';

interface Props {
  item: Item;
  onEdit: (item: Item) => void;
}

const STATUS_STYLES: Record<Item['status'], string> = {
  wishlist: 'bg-sky-500/15 text-sky-300 ring-1 ring-inset ring-sky-500/30',
  purchased: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-inset ring-emerald-500/30',
  abandoned: 'bg-ink-700/40 text-ink-400 ring-1 ring-inset ring-ink-600/40',
};

const PRIORITY_DOTS: Record<Item['priority'], { color: string; label: string }> = {
  3: { color: 'bg-rose-400', label: 'High' },
  2: { color: 'bg-amber-400', label: 'Medium' },
  1: { color: 'bg-ink-500', label: 'Low' },
};

export function ItemCard({ item, onEdit }: Props) {
  const [busy, setBusy] = useState(false);
  const host = tryParseHostname(item.url);
  const dot = PRIORITY_DOTS[item.priority];

  const onDelete = async () => {
    if (!item.id) return;
    if (!confirm(`Delete "${item.title}"?`)) return;
    setBusy(true);
    try {
      await deleteItem(item.id);
    } finally {
      setBusy(false);
    }
  };

  const markPurchased = async () => {
    if (!item.id) return;
    const input = prompt('Actual price paid (leave blank to use listed price):', '');
    let actual: number | undefined;
    if (input && input.trim()) {
      const n = Number(input);
      if (!Number.isNaN(n)) actual = n;
    } else {
      actual = item.price;
    }
    setBusy(true);
    try {
      await setStatus(item.id, 'purchased', actual);
    } finally {
      setBusy(false);
    }
  };

  const markAbandoned = async () => {
    if (!item.id) return;
    setBusy(true);
    try {
      await setStatus(item.id, 'abandoned');
    } finally {
      setBusy(false);
    }
  };

  const moveToWishlist = async () => {
    if (!item.id) return;
    setBusy(true);
    try {
      await setStatus(item.id, 'wishlist');
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className="rounded-xl border border-ink-800 bg-ink-900/60 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${dot.color}`}
              title={`${dot.label} priority`}
            />
            <h3 className="truncate text-base font-semibold text-ink-50">{item.title}</h3>
          </div>
          {host && (
            <a
              href={item.url}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-0.5 inline-block truncate text-xs text-ink-400 hover:text-ink-200 hover:underline"
            >
              {host} ↗
            </a>
          )}
        </div>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${STATUS_STYLES[item.status]}`}>
          {item.status}
        </span>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <span className="font-medium text-ink-100">
          {item.status === 'purchased' && item.actualPrice !== undefined
            ? formatPrice(item.actualPrice, item.currency)
            : formatPrice(item.price, item.currency)}
        </span>
        {item.status === 'purchased' && item.purchasedAt && (
          <span className="text-xs text-ink-500">bought {formatDate(item.purchasedAt)}</span>
        )}
      </div>

      {item.tags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {item.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-ink-800 px-2 py-0.5 text-xs text-ink-300"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {item.notes && (
        <p className="mt-2 whitespace-pre-wrap text-sm text-ink-400">{item.notes}</p>
      )}

      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        <button
          type="button"
          onClick={() => onEdit(item)}
          disabled={busy}
          className="rounded-md bg-ink-800 px-2.5 py-1 text-ink-200 hover:bg-ink-700 disabled:opacity-50"
        >
          Edit
        </button>
        {item.status !== 'purchased' && (
          <button
            type="button"
            onClick={markPurchased}
            disabled={busy}
            className="rounded-md bg-emerald-500/20 px-2.5 py-1 text-emerald-300 hover:bg-emerald-500/30 disabled:opacity-50"
          >
            Mark purchased
          </button>
        )}
        {item.status !== 'abandoned' && (
          <button
            type="button"
            onClick={markAbandoned}
            disabled={busy}
            className="rounded-md bg-ink-800 px-2.5 py-1 text-ink-300 hover:bg-ink-700 disabled:opacity-50"
          >
            Abandon
          </button>
        )}
        {item.status !== 'wishlist' && (
          <button
            type="button"
            onClick={moveToWishlist}
            disabled={busy}
            className="rounded-md bg-sky-500/20 px-2.5 py-1 text-sky-300 hover:bg-sky-500/30 disabled:opacity-50"
          >
            Restore
          </button>
        )}
        <button
          type="button"
          onClick={onDelete}
          disabled={busy}
          className="ml-auto rounded-md px-2.5 py-1 text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 disabled:opacity-50"
        >
          Delete
        </button>
      </div>
    </li>
  );
}
