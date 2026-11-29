const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const sanitizeInPlace = (target) => {
  if (!target || typeof target !== 'object') {
    return target;
  }

  if (Array.isArray(target)) {
    for (let i = 0; i < target.length; i += 1) {
      sanitizeInPlace(target[i]);
    }
    return target;
  }

  for (const key of Object.keys(target)) {
    if (FORBIDDEN_KEYS.has(key) || key.startsWith('$') || key.includes('.')) {
      delete target[key];
    } else {
      sanitizeInPlace(target[key]);
    }
  }

  return target;
};

export const sanitizeRequest = (req, _res, next) => {
  if (req.body) sanitizeInPlace(req.body);
  if (req.params) sanitizeInPlace(req.params);
  if (req.query) sanitizeInPlace(req.query);
  next();
};
