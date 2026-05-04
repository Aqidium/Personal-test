import { useEffect, useState, type FormEvent } from 'react';
import type { Item, ItemStatus, NewItem, Priority } from '../db/stash';
import { addItem, updateItem } from '../db/stash';
import { parseTags } from '../lib/format';

interface Props {
  item: Item | null;
  onClose: () => void;
}

const PRIORITIES: Array<{ value: Priority; label: string }> = [
  { value: 1, label: 'Low' },
  { value: 2, label: 'Medium' },
  { value: 3, label: 'High' },
];

const STATUSES: Array<{ value: ItemStatus; label: string }> = [
  { value: 'wishlist', label: 'Wishlist' },
  { value: 'purchased', label: 'Purchased' },
  { value: 'abandoned', label: 'Abandoned' },
];

interface FormState {
  title: string;
  url: string;
  price: string;
  currency: string;
  priority: Priority;
  status: ItemStatus;
  tags: string;
  notes: string;
  actualPrice: string;
}

function toFormState(item: Item | null): FormState {
  if (!item) {
    return {
      title: '',
      url: '',
      price: '',
      currency: 'USD',
      priority: 2,
      status: 'wishlist',
      tags: '',
      notes: '',
      actualPrice: '',
    };
  }
  return {
    title: item.title,
    url: item.url ?? '',
    price: item.price !== undefined ? String(item.price) : '',
    currency: item.currency,
    priority: item.priority,
    status: item.status,
    tags: item.tags.join(', '),
    notes: item.notes ?? '',
    actualPrice: item.actualPrice !== undefined ? String(item.actualPrice) : '',
  };
}

export function ItemForm({ item, onClose }: Props) {
  const [state, setState] = useState<FormState>(() => toFormState(item));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setState(toFormState(item));
  }, [item]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setState((s) => ({ ...s, [key]: value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!state.title.trim()) {
      setError('Title is required');
      return;
    }
    setError(null);
    setSaving(true);
    try {
      const priceNum = state.price.trim() === '' ? undefined : Number(state.price);
      if (priceNum !== undefined && Number.isNaN(priceNum)) {
        setError('Price must be a number');
        setSaving(false);
        return;
      }
      const actualNum =
        state.actualPrice.trim() === '' ? undefined : Number(state.actualPrice);
      if (actualNum !== undefined && Number.isNaN(actualNum)) {
        setError('Actual price must be a number');
        setSaving(false);
        return;
      }

      const payload: NewItem = {
        title: state.title.trim(),
        url: state.url.trim() || undefined,
        price: priceNum,
        currency: state.currency.trim().toUpperCase() || 'USD',
        priority: state.priority,
        status: state.status,
        tags: parseTags(state.tags),
        notes: state.notes.trim() || undefined,
      };

      if (state.status === 'purchased') {
        if (actualNum !== undefined) {
          (payload as Partial<Item>).actualPrice = actualNum;
        } else if (priceNum !== undefined && item?.actualPrice === undefined) {
          (payload as Partial<Item>).actualPrice = priceNum;
        }
        if (!item?.purchasedAt) {
          (payload as Partial<Item>).purchasedAt = Date.now();
        }
      }

      if (item?.id) {
        await updateItem(item.id, payload);
      } else {
        await addItem(payload);
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-20 flex items-end justify-center bg-ink-950/80 p-0 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-ink-800 bg-ink-900 p-5 sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{item ? 'Edit item' : 'New item'}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-ink-400 hover:bg-ink-800 hover:text-ink-100"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <form className="space-y-3" onSubmit={onSubmit}>
          <Field label="Title">
            <input
              required
              type="text"
              value={state.title}
              onChange={(e) => update('title', e.target.value)}
              className={inputCls}
              autoFocus
            />
          </Field>

          <Field label="URL">
            <input
              type="url"
              value={state.url}
              onChange={(e) => update('url', e.target.value)}
              placeholder="https://…"
              className={inputCls}
            />
          </Field>

          <div className="grid grid-cols-3 gap-2">
            <Field label="Price" className="col-span-2">
              <input
                type="number"
                step="0.01"
                inputMode="decimal"
                value={state.price}
                onChange={(e) => update('price', e.target.value)}
                className={inputCls}
              />
            </Field>
            <Field label="Currency">
              <input
                type="text"
                maxLength={3}
                value={state.currency}
                onChange={(e) => update('currency', e.target.value.toUpperCase())}
                className={inputCls}
              />
            </Field>
          </div>

          <Field label="Priority">
            <div className="flex gap-1 rounded-md bg-ink-950 p-1">
              {PRIORITIES.map((p) => {
                const active = state.priority === p.value;
                return (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => update('priority', p.value)}
                    className={`flex-1 rounded px-2 py-1.5 text-sm ${
                      active ? 'bg-ink-700 text-ink-50' : 'text-ink-400 hover:text-ink-200'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </Field>

          <Field label="Status">
            <div className="flex gap-1 rounded-md bg-ink-950 p-1">
              {STATUSES.map((s) => {
                const active = state.status === s.value;
                return (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => update('status', s.value)}
                    className={`flex-1 rounded px-2 py-1.5 text-sm ${
                      active ? 'bg-ink-700 text-ink-50' : 'text-ink-400 hover:text-ink-200'
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          </Field>

          {state.status === 'purchased' && (
            <Field label="Actual price (optional)">
              <input
                type="number"
                step="0.01"
                inputMode="decimal"
                value={state.actualPrice}
                onChange={(e) => update('actualPrice', e.target.value)}
                placeholder="Defaults to listed price"
                className={inputCls}
              />
            </Field>
          )}

          <Field label="Tags (comma-separated)">
            <input
              type="text"
              value={state.tags}
              onChange={(e) => update('tags', e.target.value)}
              placeholder="electronics, gift, kitchen"
              className={inputCls}
            />
          </Field>

          <Field label="Notes">
            <textarea
              value={state.notes}
              onChange={(e) => update('notes', e.target.value)}
              rows={3}
              className={`${inputCls} resize-none`}
            />
          </Field>

          {error && <p className="text-sm text-rose-400">{error}</p>}

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-md border border-ink-700 px-3 py-2 text-sm text-ink-200 hover:bg-ink-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-md bg-emerald-500 px-3 py-2 text-sm font-medium text-ink-950 hover:bg-emerald-400 disabled:opacity-50"
            >
              {saving ? 'Saving…' : item ? 'Save' : 'Add item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const inputCls =
  'w-full rounded-md border border-ink-800 bg-ink-950 px-3 py-2 text-sm text-ink-100 placeholder:text-ink-500 focus:border-emerald-500 focus:outline-none';

function Field({
  label,
  children,
  className = '',
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`block text-sm ${className}`}>
      <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink-400">
        {label}
      </span>
      {children}
    </label>
  );
}
