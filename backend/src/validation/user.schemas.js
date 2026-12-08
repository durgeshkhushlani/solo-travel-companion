import { z } from 'zod';
import { INTERESTS, MAX_INTERESTS } from '../domain/interests.js';

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  bio: z.string().trim().max(500).optional(),
  interests: z.array(z.enum(INTERESTS)).max(MAX_INTERESTS).optional(),
  travelStyle: z.string().trim().max(40).optional(),
  photoUrl: z.string().url().max(500).optional(),
});

export const userSearchQuerySchema = z.object({ q: z.string().trim().min(2).max(60) });
export const userIdParamSchema = z.object({ id: z.string().uuid() });
export const targetBodySchema = z.object({ userId: z.string().uuid() });
export const otherUserParamSchema = z.object({ userId: z.string().uuid() });
