import jwt from 'jsonwebtoken';

export function requireJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is required for authentication');
  return secret;
}

export const jwttoken = {
  sign: payload =>
    jwt.sign(payload, requireJwtSecret(), {
      algorithm: 'HS256',
      expiresIn: process.env.JWT_EXPIRES_IN || '1d',
    }),
  verify: token =>
    jwt.verify(token, requireJwtSecret(), { algorithms: ['HS256'] }),
};
