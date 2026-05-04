import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Item, type ItemStatus } from './db/stash';
import { ItemList } from './components/ItemList';
import { ItemForm } from './components/ItemForm';
import { FilterBar, type Filters } from './components/FilterBar';

const initialFilters: Filters = {
  status: 'all',
  tags: [],
  priority: 'all',
  search: '',
};

export function App() {
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [editing, setEditing] = useState<Item | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const items = useLiveQuery(() => db.items.orderBy('createdAt').reverse().toArray(), []);

  const allTags = useMemo(() => {
    if (!items) return [];
    const set = new Set<string>();
    for (const i of items) i.tags.forEach((t) => set.add(t));
    return Array.from(set).sort();
  }, [items]);

  const filtered = useMemo(() => {
    if (!items) return undefined;
    const q = filters.search.trim().toLowerCase();
    return items.filter((it) => {
      if (filters.status !== 'all' && it.status !== filters.status) return false;
      if (filters.priority !== 'all' && it.priority !== filters.priority) return false;
      if (filters.tags.length > 0 && !filters.tags.every((t) => it.tags.includes(t))) return false;
      if (q) {
        const hay = `${it.title} ${it.notes ?? ''} ${it.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, filters]);

  const counts = useMemo(() => {
    const c: Record<ItemStatus | 'all', number> = {
      all: 0,
      wishlist: 0,
      purchased: 0,
      abandoned: 0,
    };
    if (!items) return c;
    c.all = items.length;
    for (const it of items) c[it.status] += 1;
    return c;
  }, [items]);

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (item: Item) => {
    setEditing(item);
    setFormOpen(true);
  };
  const closeForm = () => {
    setFormOpen(false);
    setEditing(null);
  };

  return (
    <div className="min-h-full">
      <header className="sticky top-0 z-10 border-b border-ink-800 bg-ink-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 font-bold text-ink-950">
              S
            </div>
            <h1 className="text-lg font-semibold tracking-tight">Stash</h1>
          </div>
          <button
            type="button"
            onClick={openNew}
            className="rounded-md bg-emerald-500 px-3 py-1.5 text-sm font-medium text-ink-950 hover:bg-emerald-400"
          >
            + Add
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pb-24 pt-4">
        <FilterBar
          filters={filters}
          onChange={setFilters}
          availableTags={allTags}
          counts={counts}
        />
        <ItemList items={filtered} onEdit={openEdit} />
      </main>

      {formOpen && <ItemForm item={editing} onClose={closeForm} />}
    </div>
  );
}
