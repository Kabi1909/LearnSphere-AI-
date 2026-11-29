import { ZodError } from 'zod';
import { AppError } from '../utils/AppError.js';

export const validate = (schemas) => (req, _res, next) => {
  try {
    if (schemas.params) {
      req.params = schemas.params.parse(req.params);
    }
    if (schemas.query) {
      req.query = schemas.query.parse(req.query);
    }
    if (schemas.body) {
      req.body = schemas.body.parse(req.body);
    }
    next();
  } catch (err) {
    if (err instanceof ZodError) {
      const formattedErrors = err.issues.map((issue) => ({
        field: issue.path.join('.') || 'request',
        message: issue.message,
      }));
      return next(new AppError('Validation failed', 400, formattedErrors, 'VALIDATION_ERROR'));
    }
    return next(err);
  }
};
