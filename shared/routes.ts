
import { z } from 'zod';
import { insertCaptureSchema, captures } from './schema';

export const api = {
  captures: {
    list: {
      method: 'GET' as const,
      path: '/api/captures' as const,
      responses: {
        200: z.array(z.custom<typeof captures.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/captures' as const,
      input: insertCaptureSchema,
      responses: {
        201: z.custom<typeof captures.$inferSelect>(),
        400: z.object({ message: z.string() }),
      },
    },
  },
};
