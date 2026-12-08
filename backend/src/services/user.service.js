import { notFound } from '../domain/errors.js';

// Profile reads and edits. Only the owner edits; the route passes the Session's own id.
export function createUserService({ repos }) {
  return {
    async get(id) {
      const user = await repos.users.findById(id);
      if (!user || !user.active) throw notFound('User');
      return user;
    },

    // Find people by name. Each result says how it relates to the searcher so the UI can offer
    // the right button. People who blocked the searcher are left out, like in matching.
    async search(userId, query) {
      const found = await repos.users.search(query, userId);
      const results = [];
      for (const user of found) {
        if (await repos.blocks.exists(user.id, userId)) continue;
        const link = await repos.friendships.findBetween(userId, user.id);
        let relation = 'none';
        if (link?.status === 'ACCEPTED') relation = 'friend';
        else if (link) relation = link.requesterId === userId ? 'requested' : 'incoming';
        results.push({ user, relation });
      }
      return results;
    },

    async update(id, input) {
      const user = await repos.users.update(id, input);
      await repos.embeddings.clearUser(id);
      return user;
    },
  };
}
