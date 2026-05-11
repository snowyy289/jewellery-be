import { Request, Response } from "express";
import { permissionService } from "../../services/admin/permission.service";
import { permissionList } from "../../config/permisstion";

// [GET] /admin/permissions
export const index = async (req: Request, res: Response) => {
  try {
    const permissions = await permissionService.findAll();
    res.status(200).json({
      code: 200,
      message: "Get permissions successfully",
      data: permissions
    });
  } catch (error) {
    console.error("Permission index error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [POST] /admin/permissions/create
export const createPost = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("permission-create");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({
        code: 403,
        message: "Không có quyền sử dụng tính năng này!",
      });
    }

    const exists = await permissionService.findByValue(req.body.value);
    if (exists) {
      return res.status(400).json({ code: 400, message: "Mã quyền này đã tồn tại!" });
    }

    if (reqAuth.account) {
      req.body.createBy = reqAuth.account.id;
      req.body.updateBy = reqAuth.account.id;
    }

    await permissionService.create(req.body);
    
    res.status(201).json({
      code: 201,
      message: "Tạo quyền thành công"
    });
  } catch (error) {
    console.error("Permission create error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [POST] /admin/permissions/sync
export const syncPermissions = async (req: Request, res: Response) => {
  try {
    // Map permissionList to include group names
    const dataToSync = [
      // Dashboard
      { ...permissionList[0], group: "Tổng quan" },
      
      // Products (1-4)
      { ...permissionList[1], group: "Sản phẩm" },
      { ...permissionList[2], group: "Sản phẩm" },
      { ...permissionList[3], group: "Sản phẩm" },
      { ...permissionList[4], group: "Sản phẩm" },
      
      // Categories (5-8)
      { ...permissionList[5], group: "Danh mục sản phẩm" },
      { ...permissionList[6], group: "Danh mục sản phẩm" },
      { ...permissionList[7], group: "Danh mục sản phẩm" },
      { ...permissionList[8], group: "Danh mục sản phẩm" },
      
      // Banners (9-12)
      { ...permissionList[9], group: "Banner" },
      { ...permissionList[10], group: "Banner" },
      { ...permissionList[11], group: "Banner" },
      { ...permissionList[12], group: "Banner" },
      
      // Articles (13-16)
      { ...permissionList[13], group: "Bài viết" },
      { ...permissionList[14], group: "Bài viết" },
      { ...permissionList[15], group: "Bài viết" },
      { ...permissionList[16], group: "Bài viết" },
      
      // Suppliers (17-20)
      { ...permissionList[17], group: "Nhà cung cấp" },
      { ...permissionList[18], group: "Nhà cung cấp" },
      { ...permissionList[19], group: "Nhà cung cấp" },
      { ...permissionList[20], group: "Nhà cung cấp" },
      
      // Stock Import (21-24)
      { ...permissionList[21], group: "Nhập kho" },
      { ...permissionList[22], group: "Nhập kho" },
      { ...permissionList[23], group: "Nhập kho" },
      { ...permissionList[24], group: "Nhập kho" },
      
      // Stock Export (25-28)
      { ...permissionList[25], group: "Xuất kho" },
      { ...permissionList[26], group: "Xuất kho" },
      { ...permissionList[27], group: "Xuất kho" },
      { ...permissionList[28], group: "Xuất kho" },
      
      // Orders (29-31)
      { ...permissionList[29], group: "Đơn hàng" },
      { ...permissionList[30], group: "Đơn hàng" },
      { ...permissionList[31], group: "Đơn hàng" },
      
      // Customers (32-34)
      { ...permissionList[32], group: "Khách hàng" },
      { ...permissionList[33], group: "Khách hàng" },
      { ...permissionList[34], group: "Khách hàng" },
      
      // Vouchers (35-37)
      { ...permissionList[35], group: "Voucher" },
      { ...permissionList[36], group: "Voucher" },
      { ...permissionList[37], group: "Voucher" },
      
      // Inventory (38-39)
      { ...permissionList[38], group: "Kho hàng" },
      { ...permissionList[39], group: "Kho hàng" },
      
      // Roles (40-44)
      { ...permissionList[40], group: "Phân quyền" },
      { ...permissionList[41], group: "Phân quyền" },
      { ...permissionList[42], group: "Phân quyền" },
      { ...permissionList[43], group: "Phân quyền" },
      { ...permissionList[44], group: "Phân quyền" },
      
      // Admins (45-48)
      { ...permissionList[45], group: "Quản trị viên" },
      { ...permissionList[46], group: "Quản trị viên" },
      { ...permissionList[47], group: "Quản trị viên" },
      { ...permissionList[48], group: "Quản trị viên" },
      
      // Settings (49)
      { ...permissionList[49], group: "Cài đặt" },
    ];

    const result = await permissionService.sync(dataToSync);
    
    res.status(200).json({
      code: 200,
      message: `Đồng bộ thành công! Thêm mới: ${result.syncedCount}, Đã tồn tại: ${result.skippedCount}`
    });
  } catch (error) {
    console.error("Sync permissions error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [PATCH] /admin/permissions/edit/:id
export const editPatch = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;

    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("permission-edit");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({
        code: 403,
        message: "Không có quyền sử dụng tính năng này!",
      });
    }

    if (req.body.value) {
      const exists = await permissionService.findByValue(req.body.value, req.params.id as string);
      if (exists) {
        return res.status(400).json({ code: 400, message: "Mã quyền này đã trùng với quyền khác!" });
      }
    }

    if (reqAuth.account) {
      req.body.updateBy = reqAuth.account.id;
    }

    await permissionService.update(req.params.id as string, req.body);

    res.status(200).json({
      code: 200,
      message: "Cập nhật quyền thành công!"
    });
  } catch (error) {
    console.error("Permission edit error:", error);
    res.status(500).json({
      code: 500,
      message: "Id không tồn tại hoặc Lỗi Server!",
    });
  }
};

// [DELETE] /admin/permissions/delete/:id
export const deletePermission = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("permission-delete");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({
        code: 403,
        message: "Không có quyền sử dụng tính năng này!",
      });
    }

    const updateData: any = {
      deleted: true,
      deletedAt: new Date()
    };
    
    if (reqAuth.account) {
      updateData.deletedBy = reqAuth.account.id;
    }

    await permissionService.delete(req.params.id as string, updateData);

    res.status(200).json({
      code: 200,
      message: "Đã xoá quyền thành công!"
    });
  } catch (error) {
    console.error("Permission delete error:", error);
    res.status(500).json({
      code: 500,
      message: "Id không tồn tại hoặc lỗi Server!",
    });
  }
};
