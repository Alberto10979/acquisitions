import { eq } from 'drizzle-orm';
import { db } from '#config/database.js';
import { users } from '#models/users.model.js';
import { hashPassword } from '#services/auth.service.js';

const userFields = {
  id: users.id,
  email: users.email,
  name: users.name,
  role: users.role,
  created_at: users.created_at,
  updated_at: users.updated_at,
};

export class UserNotFoundError extends Error {
  constructor() {
    super('User not found');
    this.name = 'UserNotFoundError';
  }
}

export function getAllUsers() {
  return db.select(userFields).from(users);
}

export async function getUserById(id) {
  const [user] = await db
    .select(userFields)
    .from(users)
    .where(eq(users.id, id))
    .limit(1);
  return user;
}

export async function updateUser(id, { name, email, password, role }) {
  const passwordHash =
    password === undefined ? undefined : await hashPassword(password);
  const [user] = await db
    .update(users)
    .set({ name, email, password: passwordHash, role, updated_at: new Date() })
    .where(eq(users.id, id))
    .returning(userFields);

  if (!user) throw new UserNotFoundError();
  return user;
}

export async function deleteUser(id) {
  const [deletedUser] = await db
    .delete(users)
    .where(eq(users.id, id))
    .returning({ id: users.id });
  if (!deletedUser) throw new UserNotFoundError();
}
