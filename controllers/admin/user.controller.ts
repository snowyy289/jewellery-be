import { Request, Response } from "express";
import User from "../../models/user.model";
import Role from "../../models/role.model";
import bcrypt from "bcryptjs";
import { filterStatusHelper } from "../../helpers/filterStatus.helper";
import { searchHelper } from "../../helpers/search.helper";
import { paginationHelper } from "../../helpers/pagination.helper";

// [GET] /admin/users
export const index = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("user-view");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền xem danh sách người dùng!" });
      return;
    }

    let find: any = {
      deleted: false
    };

    // Filter Status
    const filterStatus = filterStatusHelper(req.query);
    if (req.query.status) {
      find.status = req.query.status;
    }

    // Search
    const searchObject = searchHelper(req.query);
    if (searchObject.regex) {
      find.$or = [
        { fullName: searchObject.regex },
        { email: searchObject.regex }
      ];
    }

    // Pagination
    const countUsers = await User.countDocuments(find);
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

    const users = await User.find(find)
      .populate("role_id", "name")
      .sort({ createdAt: -1 })
      .limit(objectPagination.limitItems)
      .skip(objectPagination.skip);

    res.json({ 
      code: "success", 
      users,
      pagination: objectPagination,
      filterStatus: filterStatus
    });
  } catch (error) {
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

    const user = await User.findOne({ _id: req.params.id, deleted: false })
      .populate("role_id", "name");

    if (!user) {
      res.json({ code: "error", message: "Người dùng không tồn tại!" });
      return;
    }

    res.json({ code: "success", user });
  } catch (error) {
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

    // Kiểm tra email đã tồn tại chưa
    const existUser = await User.findOne({ email: req.body.email, deleted: false });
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

    const user = new User(req.body);
    await user.save();

    res.json({ code: "success", message: "Tạo người dùng thành công!" });
  } catch (error) {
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

    // Nếu có thay đổi password thì hash lại
    if (req.body.password && req.body.password.trim() !== "") {
      const salt = await bcrypt.genSalt(10);
      req.body.password = await bcrypt.hash(req.body.password, salt);
    } else {
      delete req.body.password;
    }

    if (reqAuth.account) {
      req.body.updateBy = reqAuth.account.id;
    }

    await User.updateOne({ _id: req.params.id, deleted: false }, req.body);

    res.json({ code: "success", message: "Cập nhật người dùng thành công!" });
  } catch (error) {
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

    await User.updateOne({ _id: req.params.id }, updateData);

    res.json({ code: "success", message: "Xóa người dùng thành công!" });
  } catch (error) {
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};
