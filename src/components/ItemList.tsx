import type { Item } from '../db/stash';
import { ItemCard } from './ItemCard';
import { EmptyState } from './EmptyState';

interface Props {
  items: Item[] | undefined;
  onEdit: (item: Item) => void;
}

export function ItemList({ items, onEdit }: Props) {
  if (items === undefined) {
    return <EmptyState title="Loading…" />;
  }
  if (items.length === 0) {
    return (
      <EmptyState
        title="Nothing here yet"
        hint="Tap + Add to track your first wishlist item."
      />
    );
  }

  const sorted = [...items].sort((a, b) => {
    if (a.status !== b.status) {
      const order: Record<Item['status'], number> = {
        wishlist: 0,
        purchased: 1,
        abandoned: 2,
      };
      return order[a.status] - order[b.status];
    }
    if (b.priority !== a.priority) return b.priority - a.priority;
    return b.createdAt - a.createdAt;
  });

  return (
    <ul className="space-y-2">
      {sorted.map((item) => (
        <ItemCard key={item.id} item={item} onEdit={onEdit} />
      ))}
    </ul>
  );
}
