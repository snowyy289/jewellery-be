import { Request, Response } from "express";
import { searchHelper } from "../../helpers/search.helper";
import { paginationHelper } from "../../helpers/pagination.helper";
import { roleService } from "../../services/admin/role.service";
import { permissionService } from "../../services/admin/permission.service";

// [GET] /admin/roles/
export const roleList = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("rolelist-view");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền xem danh sách nhóm quyền!" });
      return;
    }

    // Search
    const searchObject = searchHelper(req.query);
    if (searchObject.regex) {
      req.query.keyword = searchObject.regex as any;
    }

    // Pagination
    const countRoles = await roleService.count(req.query);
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

    const roles = await roleService.findAll(req.query, objectPagination);

    res.json({
      code: "success",
      roles: roles,
      pagination: objectPagination
    });
  } catch (error) {
    console.error("Role list error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [GET] /admin/roles/permissions
export const rolePermissions = async (req: Request, res: Response) => {
  try {
    const permissions = await permissionService.findAll();
    res.json({
      code: "success",
      permissionList: permissions
    });
  } catch (error) {
    console.error("Role permissions error:", error);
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

    await roleService.create(req.body);
    
    res.json({
      code: "success",
      message: "Tạo nhóm quyền thành công"
    });
  } catch (error) {
    console.error("Role create error:", error);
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

    const id = req.params.id as string;

    if (reqAuth.account) {
      req.body.updateBy = reqAuth.account.id;
    }

    await roleService.update(id, req.body);

    res.json({
      code: "success",
      message: "Cập nhật nhóm quyền thành công!"
    });
  } catch (error) {
    console.error("Role edit error:", error);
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

    const id = req.params.id as string;
    const updateData: any = {
      deleted: true,
      deletedAt: new Date()
    };
    
    if (reqAuth.account) {
      updateData.deletedBy = reqAuth.account.id;
    }

    await roleService.delete(id, updateData);

    res.json({
      code: "success",
      message: "Đã xoá nhóm quyền thành công!"
    });
  } catch (error) {
    console.error("Role delete error:", error);
    res.json({
      code: "error",
      message: "Id không tồn tại hoặc lỗi Server!",
    });
  }
};
