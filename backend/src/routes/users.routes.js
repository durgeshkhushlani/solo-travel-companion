import { Router } from 'express';
import { createUsersController } from '../controllers/friends.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler as wrap } from '../utils/asyncHandler.js';
import { toSummary } from '../utils/dto.js';
import {
  updateProfileSchema,
  userIdParamSchema,
  userSearchQuerySchema,
} from '../validation/user.schemas.js';

export function userRoutes({ users, plans }) {
  const c = createUsersController({ users });
  const router = Router();

  router.use(requireAuth);
  router.patch('/me', validate(updateProfileSchema), wrap(c.updateMe));
  // Before '/:id', or "search" would be read as an id.
  router.get(
    '/search',
    validate(userSearchQuerySchema, 'query'),
    wrap(async (req, res) => {
      const found = await users.search(req.user.id, req.query.q);
      res.json({ items: found.map(({ user, relation }) => ({ user: toSummary(user), relation })) });
    }),
  );
  router.get('/:id', validate(userIdParamSchema, 'params'), wrap(c.get));
  router.get(
    '/:id/trips',
    validate(userIdParamSchema, 'params'),
    wrap(async (req, res) => res.json(await plans.forUser(req.params.id))),
  );

  return router;
}
