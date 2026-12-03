// Every analyst record as a dashboard card, most recently active first.
import { storeGet, storeSetMembers } from './store';
import { analystToCard, type PersonCard } from './people';

export async function loadUsers(): Promise<any[]> {
  const ids = await storeSetMembers('naya:users');
  const users = await Promise.all(ids.map(id => storeGet(`user:${id}`)));
  return users.filter(Boolean);
}

export async function loadPeople(filter = ''): Promise<PersonCard[]> {
  const q = filter.trim().toLowerCase();
  return (await loadUsers())
    .map(analystToCard)
    .filter(p => !q || `${p.name} ${p.email}`.toLowerCase().includes(q))
    .sort((a, b) => b.last_activity - a.last_activity);
}
