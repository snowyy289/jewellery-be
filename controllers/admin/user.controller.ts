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
      return res.status(403).json({ code: 403, message: "Không có quyền xem danh sách người dùng!" });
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

    res.status(200).json({ 
      code: 200,
      message: "Get users successfully",
      data: users,
      pagination: objectPagination,
      filterStatus: filterStatus
    });
  } catch (error) {
    console.error("User index error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [GET] /admin/users/detail/:id
export const detail = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("user-view");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền xem thông tin người dùng!" });
    }

    const user = await userService.findById(req.params.id as string);

    if (!user) {
      return res.status(404).json({ code: 404, message: "Người dùng không tồn tại!" });
    }

    res.status(200).json({ code: 200, message: "Get user successfully", data: user });
  } catch (error) {
    console.error("User detail error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [POST] /admin/users/create
export const createPost = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("user-create");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền tạo người dùng!" });
    }

    // Check email
    const existUser = await userService.findByEmail(req.body.email);
    if (existUser) {
      return res.status(400).json({ code: 400, message: "Email đã được sử dụng!" });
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

    res.status(201).json({ code: 201, message: "Tạo người dùng thành công!" });
  } catch (error) {
    console.error("User create error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [PATCH] /admin/users/edit/:id
export const editPatch = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("user-edit");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền chỉnh sửa người dùng!" });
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

    res.status(200).json({ code: 200, message: "Cập nhật người dùng thành công!" });
  } catch (error) {
    console.error("User edit error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [DELETE] /admin/users/delete/:id
export const userDelete = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("user-delete");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền xóa người dùng!" });
    }

    const updateData: any = {
      deleted: true,
      deletedAt: new Date()
    };

    if (reqAuth.account) {
      updateData.deletedBy = reqAuth.account.id;
    }

    await userService.delete(req.params.id as string, updateData);

    res.status(200).json({ code: 200, message: "Xóa người dùng thành công!" });
  } catch (error) {
    console.error("User delete error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};
