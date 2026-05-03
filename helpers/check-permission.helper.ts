/**
 * Check if user has permission (supports wildcard "*" for admin)
 * @param permissions - User's permissions array
 * @param required - Required permission
 * @returns boolean
 */
export const hasPermission = (permissions: string[] | undefined, required: string): boolean => {
  if (!permissions) return false;
  return permissions.includes("*") || permissions.includes(required);
};
