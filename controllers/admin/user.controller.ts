import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { filterStatusHelper } from "../../helpers/filterStatus.helper";
import { searchHelper } from "../../helpers/search.helper";
import { paginationHelper } from "../../helpers/pagination.helper";
import { userService } from "../../services/admin/user.service";

// [GET] /admin/users
export const index = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("user-view");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền xem danh sách người dùng!" });
      return;
    }

    // Search
    const searchObject = searchHelper(req.query);
    if (searchObject.regex) {
      req.query.keyword = searchObject.regex as any;
    }

    // Pagination
    const countUsers = await userService.count(req.query);
    let objectPagination = paginationHelper(
      {
        currentPage: 1,
        limitItems: 10,
        skip: 0,
        totalPage: 0
      },
      req.query,
      countUsers
    );

    const users = await userService.findAll(req.query, objectPagination);

    // Filter Status (for UI)
    const filterStatus = filterStatusHelper(req.query);

    res.json({ 
      code: "success", 
      users,
      pagination: objectPagination,
      filterStatus: filterStatus
    });
  } catch (error) {
    console.error("User index error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [GET] /admin/users/detail/:id
export const detail = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("user-view");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền xem thông tin người dùng!" });
      return;
    }

    const user = await userService.findById(req.params.id as string);

    if (!user) {
      res.json({ code: "error", message: "Người dùng không tồn tại!" });
      return;
    }

    res.json({ code: "success", user });
  } catch (error) {
    console.error("User detail error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [POST] /admin/users/create
export const createPost = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("user-create");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền tạo người dùng!" });
      return;
    }

    // Check email
    const existUser = await userService.findByEmail(req.body.email);
    if (existUser) {
      res.json({ code: "error", message: "Email đã được sử dụng!" });
      return;
    }

    // Hash password
    if (req.body.password) {
      const salt = await bcrypt.genSalt(10);
      req.body.password = await bcrypt.hash(req.body.password, salt);
    }

    if (reqAuth.account) {
      req.body.createBy = reqAuth.account.id;
      req.body.updateBy = reqAuth.account.id;
    }

    if (!req.body.status) {
      req.body.status = "active";
    }

    await userService.create(req.body);

    res.json({ code: "success", message: "Tạo người dùng thành công!" });
  } catch (error) {
    console.error("User create error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [PATCH] /admin/users/edit/:id
export const editPatch = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("user-edit");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền chỉnh sửa người dùng!" });
      return;
    }

    // Hash password if changed
    if (req.body.password && req.body.password.trim() !== "") {
      const salt = await bcrypt.genSalt(10);
      req.body.password = await bcrypt.hash(req.body.password, salt);
    } else {
      delete req.body.password;
    }

    if (reqAuth.account) {
      req.body.updateBy = reqAuth.account.id;
    }

    await userService.update(req.params.id as string, req.body);

    res.json({ code: "success", message: "Cập nhật người dùng thành công!" });
  } catch (error) {
    console.error("User edit error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [DELETE] /admin/users/delete/:id
export const userDelete = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("user-delete");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền xóa người dùng!" });
      return;
    }

    const updateData: any = {
      deleted: true,
      deletedAt: new Date()
    };

    if (reqAuth.account) {
      updateData.deletedBy = reqAuth.account.id;
    }

    await userService.delete(req.params.id as string, updateData);

    res.json({ code: "success", message: "Xóa người dùng thành công!" });
  } catch (error) {
    console.error("User delete error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};
