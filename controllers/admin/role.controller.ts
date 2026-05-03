import { Request, Response } from "express";
import Role from "../../models/role.model";
import Permission from "../../models/permission.model";
import { searchHelper } from "../../helpers/search.helper";
import { paginationHelper } from "../../helpers/pagination.helper";

// [GET] /admin/roles/
export const roleList = async (req: Request, res: Response) => {
  try {
    let find: any = {
      deleted: false
    };

    // Search
    const searchObject = searchHelper(req.query);
    if (searchObject.regex) {
      find.name = searchObject.regex;
    }

    // Pagination
    const countRoles = await Role.countDocuments(find);
    let objectPagination = paginationHelper(
      {
        currentPage: 1,
        limitItems: 10,
        skip: 0,
        totalPage: 0
      },
      req.query,
      countRoles
    );

    const roles = await Role.find(find)
      .limit(objectPagination.limitItems)
      .skip(objectPagination.skip);

    res.json({
      code: "success",
      roles: roles,
      pagination: objectPagination
    });
  } catch (error) {
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [GET] /admin/roles/permissions
// API lấy danh sách permissions từ database trả về cho Frontend
export const rolePermissions = async (req: Request, res: Response) => {
  try {
    const permissions = await Permission.find({ deleted: false });
    res.json({
      code: "success",
      permissionList: permissions
    });
  } catch (error) {
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [POST] /admin/roles/create
export const roleCreatePost = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    
    // Check quyền (nếu middleware phân quyền đã nhồi vào req.permissions)
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("rolelist-create");
    if (reqAuth.permissions && !hasPermission) {
      res.json({
        code: "error",
        message: "Không có quyền sử dụng tính năng này!",
      });
      return;
    }

    if (reqAuth.account) {
      req.body.createBy = reqAuth.account.id;
      req.body.updateBy = reqAuth.account.id;
    }

    const newRecord = new Role(req.body);
    await newRecord.save();
    
    res.json({
      code: "success",
      message: "Tạo nhóm quyền thành công"
    });
  } catch (error) {
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [PATCH] /admin/roles/edit/:id
export const roleEditPatch = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;

    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("rolelist-edit");
    if (reqAuth.permissions && !hasPermission) {
      res.json({
        code: "error",
        message: "Không có quyền sử dụng tính năng này!",
      });
      return;
    }

    const id = req.params.id;

    if (reqAuth.account) {
      req.body.updateBy = reqAuth.account.id;
    }

    await Role.updateOne(
      {
        _id: id,
        deleted: false,
      },
      req.body
    );

    res.json({
      code: "success",
      message: "Cập nhật nhóm quyền thành công!"
    });
  } catch (error) {
    res.json({
      code: "error",
      message: "Id không tồn tại hoặc Lỗi Server!",
    });
  }
};

// [DELETE] /admin/roles/delete/:id
export const roleDelete = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("rolelist-delete");
    if (reqAuth.permissions && !hasPermission) {
      res.json({
        code: "error",
        message: "Không có quyền sử dụng tính năng này!",
      });
      return;
    }

    const id = req.params.id;
    const updateData: any = {
      deleted: true,
      deletedAt: new Date()
    };
    
    if (reqAuth.account) {
      updateData.deletedBy = reqAuth.account.id;
    }

    await Role.updateOne({ _id: id }, updateData);

    res.json({
      code: "success",
      message: "Đã xoá nhóm quyền thành công!"
    });
  } catch (error) {
    res.json({
      code: "error",
      message: "Id không tồn tại hoặc lỗi Server!",
    });
  }
};
