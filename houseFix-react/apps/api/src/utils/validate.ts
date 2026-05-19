import type { Request, Response, NextFunction } from 'express';
import { ZodError, type ZodTypeAny, type z } from 'zod';

type Source = 'body' | 'query' | 'params';

export function validate<T extends ZodTypeAny>(schema: T, source: Source = 'body') {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      res.status(422).json({
        error: 'Validation failed',
        details: (result.error as ZodError).flatten(),
      });
      return;
    }
    (req as Request & { validated?: z.infer<T> }).validated = result.data;
    next();
  };
}

export function getValidated<T>(req: Request): T {
  return (req as Request & { validated: T }).validated;
}
