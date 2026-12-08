import { describe, it, expect } from 'vitest';
import { createUserService } from '../src/services/user.service.js';
import { createWorld } from './helpers/world.js';

function setup() {
  const world = createWorld();
  const asha = world.addUser({ id: 'asha-1', name: 'Asha' });
  const service = createUserService({ repos: world.repos });
  return { world, asha, service };
}

describe('User service', () => {
  it('returns_an_active_users_profile', async () => {
    const { asha, service } = setup();

    expect(await service.get(asha.id)).toMatchObject({ id: asha.id, name: 'Asha' });
  });

  it.each([
    ['an unknown user', 'missing'],
    ['a deactivated user', 'gone-1'],
  ])('answers_not_found_for_%s', async (_label, id) => {
    const { world, service } = setup();
    world.addUser({ id: 'gone-1', active: false });

    await expect(service.get(id)).rejects.toMatchObject({ status: 404 });
  });

  it('saves_the_changes_and_clears_the_stale_embedding', async () => {
    const { world, asha, service } = setup();
    await world.repos.embeddings.setUser(asha.id, [1, 0]);

    const updated = await service.update(asha.id, { bio: 'New bio' });

    expect(updated.bio).toBe('New bio');
    expect(world.repos.embeddings.users.has(asha.id)).toBe(false);
  });
});

describe('Finding people by name', () => {
  function people() {
    const { world, asha, service } = setup();
    const rohan = world.addUser({ id: 'rohan-1', name: 'Rohan Mehta' });
    const meera = world.addUser({ id: 'meera-1', name: 'Meera Nair' });
    return { world, asha, rohan, meera, service };
  }

  it('finds_by_part_of_the_name_ignoring_case_and_never_returns_the_searcher', async () => {
    const { asha, service } = people();

    const byName = await service.search(asha.id, 'ROH');
    const bySelf = await service.search(asha.id, 'asha');

    expect(byName.map((r) => r.user.name)).toEqual(['Rohan Mehta']);
    expect(bySelf).toEqual([]);
  });

  it('says_how_each_person_relates_to_the_searcher', async () => {
    const { world, asha, rohan, meera, service } = people();
    await world.repos.friendships.create({
      requesterId: asha.id,
      addresseeId: rohan.id,
      status: 'PENDING',
    });
    await world.repos.friendships.create({
      requesterId: meera.id,
      addresseeId: asha.id,
      status: 'ACCEPTED',
    });

    const found = await service.search(asha.id, 'm');

    expect(Object.fromEntries(found.map((r) => [r.user.id, r.relation]))).toEqual({
      'rohan-1': 'requested',
      'meera-1': 'friend',
    });
  });

  it('leaves_out_people_who_blocked_the_searcher_and_deactivated_users', async () => {
    const { world, asha, rohan, service } = people();
    world.addUser({ id: 'gone-2', name: 'Rohit Gone', active: false });
    await world.repos.blocks.add(rohan.id, asha.id);

    const found = await service.search(asha.id, 'ro');

    expect(found.map((r) => r.user.id)).not.toContain('rohan-1');
    expect(found.map((r) => r.user.id)).not.toContain('gone-2');
  });
});
