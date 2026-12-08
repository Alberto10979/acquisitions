import { z } from 'zod';

export const userIdSchema = z.object({
  id: z
    .string()
    .regex(/^[1-9][0-9]*$/)
    .transform(Number)
    .pipe(z.number().int().max(2147483647)),
});

export const updateUserSchema = z
  .strictObject({
    name: z.string().trim().min(2).max(255),
    email: z.string().trim().toLowerCase().pipe(z.email().max(255)),
    password: z
      .string()
      .min(6)
      .refine(value => Buffer.byteLength(value, 'utf8') <= 72, {
        message: 'Password must be at most 72 bytes',
      }),
    role: z.enum(['user', 'admin']),
  })
  .partial()
  .refine(updates => Object.keys(updates).length > 0, {
    message: 'Provide at least one field to update',
  });
