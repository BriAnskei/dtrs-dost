export const NotificationRooms = {
  admin: () => "role:admin",
  superAdmin: () => "role:super_admin",
  division: (divisionId: string) => `division:${divisionId}`,
  user: (userId: string) => `user:${userId}`,
} as const;
