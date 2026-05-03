/**
 * Check if user has permission
 * Supports wildcard "*" for admin users
 * @param userPermissions - Array of user's permissions
 * @param requiredPermission - The permission to check
 * @returns boolean
 */
export const hasPermission = (userPermissions: string[] | undefined, requiredPermission: string): boolean => {
  if (!userPermissions) return false;
  
  // Check for wildcard (admin has all permissions)
  if (userPermissions.includes("*")) return true;
  
  // Check for specific permission
  return userPermissions.includes(requiredPermission);
};
