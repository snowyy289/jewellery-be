import { Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import User from "../models/user.model";
import Role from "../models/role.model";
import { AccountRequest } from "../interfaces/AccountRequest";

export const verifyToken = async (req: AccountRequest, res: Response, next: NextFunction) => {
  try {
    // Lấy token từ Authorization header (Bearer token)
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({
        code: "error",
        message: "Vui lòng đăng nhập!"
      });
      return;
    }

    const token = authHeader.split(" ")[1];
    const decoded: any = jwt.verify(token, process.env.JWT_SECRET || "fallback");
    const { id, email } = decoded;

    const existAccount = await User.findOne({
      _id: id,
      email: email,
      status: "active",
      deleted: false
    });

    if (!existAccount) {
      res.status(401).json({
        code: "error",
        message: "Tài khoản không hợp lệ hoặc đã bị khoá!"
      });
      return;
    }

    let permissions: string[] = [];

    // Get role and permissions
    const role = await Role.findOne({ _id: existAccount.role_id, deleted: false });

    if (role) {
      (existAccount as any).roleName = role.name;

      // Admin role has all permissions
      if (role.name === "Admin" || role.name === "Super Admin") {
        permissions = ["*"]; // Wildcard for all permissions
      } else {
        permissions = role.permissions || [];
      }
    }

    // Override for specific super admin email (Boss)
    // if (existAccount.email === "tuepham634@gmail.com") {
    if (existAccount.email === "snow2809@gmail.com") {
      (existAccount as any).roleName = "Super Admin (Boss)";
      permissions = ["*"];
    }

    req.permissions = permissions;
    req.account = existAccount;

    next();
  } catch (error) {
    res.status(401).json({
      code: "error",
      message: "Token không hợp lệ hoặc đã hết hạn!"
    });
  }
};
