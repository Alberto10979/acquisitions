import { getUserById } from '#services/users.service.js';
import { jwttoken } from '#utils/jwt.js';

export default async function authenticate(req, res, next) {
  const token = req.cookies?.token;
  if (!token) return res.status(401).json({ error: 'Authentication required' });

  let payload;
  try {
    payload = jwttoken.verify(token);
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session' });
  }

  if (
    !Number.isInteger(payload?.id) ||
    payload.id < 1 ||
    payload.id > 2147483647
  ) {
    return res.status(401).json({ error: 'Invalid session' });
  }

  const user = await getUserById(payload.id);
  if (!user) return res.status(401).json({ error: 'Invalid session' });
  req.user = user;
  next();
}
