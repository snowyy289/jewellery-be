import { Request, Response } from "express";
import User from "../../models/user.model";
import Role from "../../models/role.model";
import bcrypt from "bcryptjs";

// [GET] /admin/my-profile
export const index = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const id = reqAuth.account.id;

    const user = await User.findOne({ _id: id, deleted: false }).select("-password");
    if (!user) {
      res.json({ code: "error", message: "Tài khoản không tồn tại!" });
      return;
    }

    let permissions: string[] = [];
    let roleTitle = "";
    if (user.role_id) {
      const role = await Role.findOne({ _id: user.role_id, deleted: false });
      if (role) {
        permissions = role.permissions;
        roleTitle = role.name || "";
      }
    }

    res.json({
      code: "success",
      user: user,
      role: roleTitle,
      permissions: permissions
    });
  } catch (error) {
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [PATCH] /admin/my-profile/update
export const updateProfile = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const id = reqAuth.account.id;
    req.body.updateBy = id;

    if (reqAuth.file) {
      req.body.avatar = reqAuth.file.path;
    } else {
      delete req.body.avatar;
    }

    await User.updateOne(
      { _id: id, deleted: false },
      req.body
    );

    res.json({ code: "success", message: "Cập nhật thông tin thành công!" });
  } catch (error) {
    res.json({ code: "error", message: error });
  }
};

// [PATCH] /admin/my-profile/change-password
export const changePassword = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const id = reqAuth.account.id;
    const { oldPassword, newPassword } = req.body;

    const user = await User.findOne({ _id: id, deleted: false });
    if (!user) {
      res.json({ code: "error", message: "Tài khoản không tồn tại!" });
      return;
    }

    const isMatch = await bcrypt.compare(oldPassword, user.password as string);
    if (!isMatch) {
      res.json({ code: "error", message: "Mật khẩu cũ không chính xác!" });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await User.updateOne(
      { _id: id, deleted: false },
      { 
        password: hashedPassword,
        updateBy: id
      }
    );

    res.json({ code: "success", message: "Đổi mật khẩu thành công!" });
  } catch (error) {
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};
