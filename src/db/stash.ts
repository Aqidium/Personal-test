import Dexie, { type Table } from 'dexie';

export type ItemStatus = 'wishlist' | 'purchased' | 'abandoned';
export type Priority = 1 | 2 | 3;

export interface Item {
  id?: number;
  title: string;
  url?: string;
  price?: number;
  currency: string;
  priority: Priority;
  status: ItemStatus;
  tags: string[];
  notes?: string;
  createdAt: number;
  updatedAt: number;
  purchasedAt?: number;
  actualPrice?: number;
}

export type NewItem = Omit<Item, 'id' | 'createdAt' | 'updatedAt'>;

class StashDB extends Dexie {
  items!: Table<Item, number>;

  constructor() {
    super('stash');
    this.version(1).stores({
      items: '++id, status, priority, createdAt, *tags',
    });
  }
}

export const db = new StashDB();

export async function addItem(input: NewItem): Promise<number> {
  const now = Date.now();
  return db.items.add({ ...input, createdAt: now, updatedAt: now });
}

export async function updateItem(id: number, patch: Partial<NewItem>): Promise<void> {
  await db.items.update(id, { ...patch, updatedAt: Date.now() });
}

export async function deleteItem(id: number): Promise<void> {
  await db.items.delete(id);
}

export async function setStatus(
  id: number,
  status: ItemStatus,
  actualPrice?: number,
): Promise<void> {
  const now = Date.now();
  const patch: Partial<Item> = { status, updatedAt: now };
  if (status === 'purchased') {
    patch.purchasedAt = now;
    if (actualPrice !== undefined) patch.actualPrice = actualPrice;
  }
  await db.items.update(id, patch);
}
