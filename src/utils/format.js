export const formatValidationError = error =>
  error.issues.map(({ path, message }) => ({ path: path.join('.'), message }));
