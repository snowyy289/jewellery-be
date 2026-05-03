import { Request, Response } from "express";
import Permission from "../../models/permission.model";
import { permissionList } from "../../config/permisstion";

// [GET] /admin/permissions
export const index = async (req: Request, res: Response) => {
  try {
    const permissions = await Permission.find({ deleted: false }).sort({ createdAt: "desc" });
    res.json({
      code: "success",
      permissions: permissions
    });
  } catch (error) {
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [POST] /admin/permissions/create
export const createPost = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    
    // Check quyền (với hê hán cũ thì check bằng string)
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("permission-create");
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

    // Check unique value
    const exists = await Permission.findOne({ value: req.body.value, deleted: false });
    if (exists) {
      res.json({ code: "error", message: "Mã quyền này đã tồn tại!" });
      return;
    }

    const newRecord = new Permission(req.body);
    await newRecord.save();
    
    res.json({
      code: "success",
      message: "Tạo quyền thành công"
    });
  } catch (error) {
    res.json({ code: "error", message: "Lỗi Server!" });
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

    let syncedCount = 0;
    let skippedCount = 0;

    for (const item of dataToSync) {
      const exists = await Permission.findOne({ value: item.value, deleted: false });
      if (!exists) {
        const newPermission = new Permission({
          title: item.label,
          value: item.value,
          group: item.group,
          description: `Quyền thuộc nhóm ${item.group}`
        });
        await newPermission.save();
        syncedCount++;
      } else {
        skippedCount++;
      }
    }
    
    res.json({
      code: "success",
      message: `Đồng bộ thành công! Thêm mới: ${syncedCount}, Đã tồn tại: ${skippedCount}`
    });
  } catch (error) {
    console.error("Sync permissions error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [PATCH] /admin/permissions/edit/:id
export const editPatch = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;

    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("permission-edit");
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

    // Check unique value (excluding current)
    if (req.body.value) {
      const exists = await Permission.findOne({ 
        value: req.body.value, 
        _id: { $ne: id },
        deleted: false 
      });
      if (exists) {
        res.json({ code: "error", message: "Mã quyền này đã trùng với quyền khác!" });
        return;
      }
    }

    await Permission.updateOne(
      {
        _id: id,
        deleted: false,
      },
      req.body
    );

    res.json({
      code: "success",
      message: "Cập nhật quyền thành công!"
    });
  } catch (error) {
    res.json({
      code: "error",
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

    await Permission.updateOne({ _id: id }, updateData);

    res.json({
      code: "success",
      message: "Đã xoá quyền thành công!"
    });
  } catch (error) {
    res.json({
      code: "error",
      message: "Id không tồn tại hoặc lỗi Server!",
    });
  }
};
