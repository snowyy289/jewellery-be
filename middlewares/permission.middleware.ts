import { Response, NextFunction } from "express";
import { AccountRequest } from "../interfaces/AccountRequest";

/**
 * Middleware to check if user has required permission
 * Supports wildcard "*" for admin users
 */
export const requirePermission = (permission: string) => {
  return (req: AccountRequest, res: Response, next: NextFunction) => {
    const reqAuth = req as any;
    
    // Check if user has wildcard or specific permission
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes(permission);
    
    if (reqAuth.permissions && !hasPermission) {
      res.json({ 
        code: "error", 
        message: `Không có quyền thực hiện thao tác này! (Cần: ${permission})` 
      });
      return;
    }
    
    next();
  };
};
