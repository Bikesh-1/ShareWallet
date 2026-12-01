/**
 * The only user fields that may be shown to other users.
 * Never include a whole User record in a response: it holds the password hash.
 */
export const publicUserSelect = {
  id: true,
  coustumerId: true,
  userdetails: { select: { name: true, profilephoto: true } },
} as const;
