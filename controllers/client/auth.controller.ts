import { Request, Response } from "express";
import { authService } from "../../services/admin/auth.service";
import { userService } from "../../services/admin/user.service";
import bcrypt from "bcryptjs";

export const registerPost = async (req: Request, res: Response) => {
  try {
    const { fullName, email, password, phone } = req.body;

    // Validate if email exists
    const existingUser = await userService.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({ code: 400, message: "Email đã tồn tại trong hệ thống!" });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create customer (no role_id indicates customer in this context)
    const newCustomerData = {
      fullName,
      email,
      phone,
      password: hashedPassword,
      status: "active",
      // role_id is intentionally omitted for customers
    };

    const createdUser = await userService.create(newCustomerData);

    res.status(201).json({ 
      code: 201, 
      message: "Đăng ký tài khoản thành công!",
      user: {
        _id: createdUser._id,
        fullName: createdUser.fullName,
        email: createdUser.email
      }
    });

  } catch (error) {
    console.error("💥 [BACKEND] Client Register Error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

export const loginPost = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    
    try {
      // Reusing validateLogin from authService
      const user = await authService.validateLogin(email, password);
      
      // We can allow users with roles to login as well, or restrict to customers only.
      // Assuming any valid user can buy products.
      
      const token = authService.generateToken(
        { id: user._id, email: user.email, role_id: user.role_id },
        "30d" // default 30 days for customers
      );

      // Return user info (without password)
      const userInfo = {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        role_id: user.role_id,
        status: user.status
      };

      const response = {
        code: 200,
        message: "Đăng nhập thành công!",
        token: token,
        user: userInfo
      };

      res.status(200).json(response);
    } catch (validateError: any) {
      res.status(401).json({ code: 401, message: validateError.message });
    }
  } catch (error) {
    console.error("💥 [BACKEND] Client Login Error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

export const getMe = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    if (!reqAuth.account) {
      return res.status(401).json({ code: 401, message: "Unauthorized" });
    }

    const user = await userService.findById(reqAuth.account._id);
    if (!user) {
      return res.status(404).json({ code: 404, message: "User not found" });
    }

    const userInfo = {
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      avatar: user.avatar,
      role_id: user.role_id,
      status: user.status
    };

    res.status(200).json({ code: 200, message: "Success", user: userInfo });
  } catch (error) {
    console.error("💥 [BACKEND] Client Get Me Error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

export const updateProfile = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    if (!reqAuth.account) {
      return res.status(401).json({ code: 401, message: "Unauthorized" });
    }

    const { fullName, phone } = req.body;
    const updateData: any = {};

    if (fullName !== undefined) updateData.fullName = fullName;
    if (phone !== undefined) updateData.phone = phone;

    if (req.body.avatar) {
      updateData.avatar = req.body.avatar;
    }

    await userService.update(reqAuth.account._id, updateData);

    const updatedUser = await userService.findById(reqAuth.account._id);

    const userInfo = {
      _id: updatedUser?._id,
      fullName: updatedUser?.fullName,
      email: updatedUser?.email,
      phone: updatedUser?.phone,
      avatar: updatedUser?.avatar,
      role_id: updatedUser?.role_id,
      status: updatedUser?.status
    };

    res.status(200).json({ code: 200, message: "Cập nhật hồ sơ thành công", user: userInfo });
  } catch (error) {
    console.error("💥 [BACKEND] Client Update Profile Error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};
