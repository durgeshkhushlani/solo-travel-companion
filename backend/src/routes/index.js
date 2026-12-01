import { Router } from 'express';
import { csrfProtection } from '../middleware/csrf.js';
import { authRoutes } from './auth.routes.js';
import { userRoutes } from './users.routes.js';
import { planRoutes } from './plans.routes.js';
import { requestRoutes } from './requests.routes.js';
import { friendRoutes } from './friends.routes.js';
import { messageRoutes } from './messages.routes.js';
import { adminRoutes } from './admin.routes.js';
import { aiRoutes } from './ai.routes.js';

export function buildApi({
  auth,
  users,
  plans,
  requests,
  friends,
  messages,
  admin,
  ai,
  clock,
  sessionGuard,
}) {
  const api = Router();
  if (sessionGuard) api.use(sessionGuard);
  api.use(csrfProtection);
  api.use('/auth', authRoutes(auth));
  api.use('/users', userRoutes({ users, plans }));
  api.use('/plans', planRoutes({ plans, requests }));
  api.use('/requests', requestRoutes({ requests }));
  api.use('/friends', friendRoutes({ friends }));
  api.use('/messages', messageRoutes({ messages }));
  api.use('/admin', adminRoutes({ admin }));
  api.use('/ai', aiRoutes({ ai, clock }));
  return api;
}
