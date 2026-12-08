const options = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
};

export const cookies = {
  set: (res, name, value) => res.cookie(name, value, options),
  clear: (res, name) => res.clearCookie(name, options),
};
