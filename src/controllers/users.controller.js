import logger from '#config/logger.js';
import * as users from '#services/users.service.js';
import { formatValidationError } from '#utils/format.js';
import {
  updateUserSchema,
  userIdSchema,
} from '#validations/users.validation.js';

function validationFailed(res, result) {
  return res.status(400).json({
    error: 'Validation failed',
    details: formatValidationError(result.error),
  });
}

export async function fetchAllUsers(req, res, next) {
  try {
    const allUsers = await users.getAllUsers();
    logger.info('Retrieved users', { count: allUsers.length });
    res.json({
      message: 'Successfully retrieved users',
      users: allUsers,
      count: allUsers.length,
    });
  } catch (error) {
    logger.error('Failed to retrieve users');
    next(error);
  }
}

export async function getUserById(req, res, next) {
  const params = userIdSchema.safeParse(req.params);
  if (!params.success) return validationFailed(res, params);

  const { id } = params.data;
  try {
    const user = await users.getUserById(id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    logger.info('Retrieved user', { userId: id });
    res.json({ user });
  } catch (error) {
    logger.error('Failed to retrieve user', { userId: id });
    next(error);
  }
}

export async function updateUser(req, res, next) {
  const params = userIdSchema.safeParse(req.params);
  if (!params.success) return validationFailed(res, params);
  const body = updateUserSchema.safeParse(req.body);
  if (!body.success) return validationFailed(res, body);

  const { id } = params.data;
  const { role, ...profile } = body.data;
  const actor = req.user;
  if (!actor) return res.status(401).json({ error: 'Authentication required' });
  if (role !== undefined && actor.role !== 'admin') {
    return res.status(403).json({ error: 'Only admins can change roles' });
  }
  if (actor.id !== id && Object.keys(profile).length > 0) {
    return res
      .status(403)
      .json({ error: 'You can only update your own profile' });
  }

  try {
    const user = await users.updateUser(id, body.data);
    logger.info('Updated user', { userId: id, actorId: actor.id });
    res.json({ message: 'User updated', user });
  } catch (error) {
    if (error instanceof users.UserNotFoundError) {
      return res.status(404).json({ error: 'User not found' });
    }
    if (error.code === '23505' || error.cause?.code === '23505') {
      return res.status(409).json({ error: 'Email already exists' });
    }
    logger.error('Failed to update user', { userId: id, actorId: actor.id });
    next(error);
  }
}

export async function deleteUser(req, res, next) {
  const params = userIdSchema.safeParse(req.params);
  if (!params.success) return validationFailed(res, params);

  const { id } = params.data;
  const actor = req.user;
  if (!actor) return res.status(401).json({ error: 'Authentication required' });
  if (actor.id !== id && actor.role !== 'admin') {
    return res
      .status(403)
      .json({ error: 'You can only delete your own account' });
  }

  try {
    await users.deleteUser(id);
    logger.info('Deleted user', { userId: id, actorId: actor.id });
    return res.status(204).end();
  } catch (error) {
    if (error instanceof users.UserNotFoundError) {
      return res.status(404).json({ error: 'User not found' });
    }
    logger.error('Failed to delete user', { userId: id, actorId: actor.id });
    next(error);
  }
}
