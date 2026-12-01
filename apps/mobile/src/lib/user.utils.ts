export const replaceCurrentUserDisplayName = (listOfUsers: { id: string; displayName: string }[], currentUserId: string) =>
  listOfUsers.map((user) =>
    user.id === currentUserId ? { ...user, displayName: 'You' } : user,
  );