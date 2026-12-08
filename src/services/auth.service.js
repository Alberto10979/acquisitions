import logger from '#config/logger.js';
import brypt from 'bcrypt';
import { db } from '#config/database.js';
import { users } from '#models/users.model.js';
import { eq } from 'drizzle-orm';
export const hashPassword = async password => {
  try {
    return await brypt.hash(password, 10);
  } catch (e) {
    logger.error(`Error hashing the password: ${e}`);
    throw new Error('Error hashing the password', { cause: e });
  }
};

export const comparePassword = async (password, hashedPassword) => {
  try {
    return await brypt.compare(password, hashedPassword);
  } catch (e) {
    logger.error(`Error comparing the password: ${e}`);
    throw new Error('Error comparing the password', { cause: e });
  }
};

export const authenticateUser = async ({ email, password }) => {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!user) throw new Error('User not found');

  const { password: hashedPassword, ...authenticatedUser } = user;
  if (!(await comparePassword(password, hashedPassword))) {
    throw new Error('Invalid password');
  }

  return authenticatedUser;
};

export const createUser = async ({ name, email, password }) => {
  try {
    const existingUser = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    if (existingUser.length > 0)
      throw new Error('User with this email already exists');
    const password_hash = await hashPassword(password);
    const [newUser] = await db
      .insert(users)
      .values({ name, email, password: password_hash, role: 'user' })
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        created_at: users.created_at,
      });
    logger.info(`User ${newUser.email} created succesfully`);
    return newUser;
  } catch (e) {
    logger.error(`Error creating user: ${e}`);
    throw e;
  }
};
