import { Request, Response } from "express";
import { userService } from "../../services/admin/user.service";
import { roleService } from "../../services/admin/role.service";

// [GET] /admin/my-profile
export const index = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const id = reqAuth.account.id;

    const user = await userService.findById(id);
    if (!user) {
      res.json({ code: "error", message: "Tài khoản không tồn tại!" });
      return;
    }

    let permissions: string[] = [];
    let roleTitle = "";
    if (user.role_id) {
      const role = await roleService.findById(user.role_id);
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
    console.error("My profile index error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [PATCH] /admin/my-profile/update
export const updateProfile = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const id = reqAuth.account.id;
    
    const updateData = { ...req.body };
    updateData.updateBy = id;

    if (reqAuth.file) {
      updateData.avatar = reqAuth.file.path;
    } else {
      delete updateData.avatar;
    }

    await userService.update(id, updateData);

    res.json({ code: "success", message: "Cập nhật thông tin thành công!" });
  } catch (error) {
    console.error("Update profile error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [PATCH] /admin/my-profile/change-password
export const changePassword = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const id = reqAuth.account.id;
    const { oldPassword, newPassword } = req.body;

    const isMatch = await userService.comparePassword(id, oldPassword);
    if (!isMatch) {
      res.json({ code: "error", message: "Mật khẩu cũ không chính xác!" });
      return;
    }

    await userService.updatePassword(id, newPassword, id);

    res.json({ code: "success", message: "Đổi mật khẩu thành công!" });
  } catch (error) {
    console.error("Change password error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};
