import { Request, Response } from "express";
import Banner from "../../models/banner.model";
import { filterStatusHelper } from "../../helpers/filterStatus.helper";
import { searchHelper } from "../../helpers/search.helper";
import { paginationHelper } from "../../helpers/pagination.helper";

// [GET] /admin/banners
export const index = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    
    // Check permission (skip if has wildcard "*")
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("banner-view");
    
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền xem banner!" });
      return;
    }

    let find: any = {
      deleted: false
    };

    // Filter by status
    const filterStatus = filterStatusHelper(req.query);
    if (req.query.status) {
      find.status = req.query.status;
    }

    // Filter by position
    if (req.query.position) {
      find.position = req.query.position;
    }

    // Search by title
    const searchObject = searchHelper(req.query);
    if (searchObject.regex) {
      find.title = searchObject.regex;
    }

    // Pagination
    const countBanners = await Banner.countDocuments(find);
    let objectPagination = paginationHelper(
      {
        currentPage: 1,
        limitItems: 10,
        skip: 0,
        totalPage: 0
      },
      req.query,
      countBanners
    );

    console.log("Banner list - find query:", find);
    console.log("Banner list - total count:", countBanners);

    const banners = await Banner.find(find)
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName")
      .sort({ position: 1, order: 1 })
      .limit(objectPagination.limitItems)
      .skip(objectPagination.skip);

    console.log("Banner list - returned:", banners.length);

    res.json({ 
      code: "success", 
      banners,
      pagination: objectPagination,
      filterStatus: filterStatus
    });
  } catch (error) {
    console.error("Banner index error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [GET] /admin/banners/detail/:id
export const detail = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("banner-view");
    
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền xem banner!" });
      return;
    }

    const banner = await Banner.findOne({ _id: req.params.id, deleted: false })
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName");

    if (!banner) {
      res.json({ code: "error", message: "Banner không tồn tại!" });
      return;
    }

    res.json({ code: "success", banner });
  } catch (error) {
    console.error("Banner detail error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [POST] /admin/banners/create
export const createPost = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    
    // Check permission (skip if has wildcard "*")
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("banner-create");
    
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền tạo banner!" });
      return;
    }

    console.log("Banner create - body:", req.body);

    // Auto-assign order if not provided
    if (!req.body.order) {
      const count = await Banner.countDocuments({ 
        deleted: false,
        position: req.body.position || 'home-slider'
      });
      req.body.order = count + 1;
    }

    // Set audit fields
    if (reqAuth.account) {
      req.body.createBy = reqAuth.account.id;
      req.body.updateBy = reqAuth.account.id;
    }

    console.log("Creating banner with data:", req.body);

    const banner = new Banner(req.body);
    await banner.save();

    console.log("Banner created successfully:", banner._id);

    res.json({ code: "success", message: "Tạo banner thành công!" });
  } catch (error: any) {
    console.error("Banner create error:", error);
    console.error("Error stack:", error.stack);
    res.json({ code: "error", message: error.message || "Lỗi Server!" });
  }
};

// [PATCH] /admin/banners/edit/:id
export const editPatch = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("banner-edit");
    
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền sửa banner!" });
      return;
    }

    // Set updateBy field
    if (reqAuth.account) {
      req.body.updateBy = reqAuth.account.id;
    }

    await Banner.updateOne({ _id: req.params.id, deleted: false }, req.body);

    res.json({ code: "success", message: "Cập nhật banner thành công!" });
  } catch (error: any) {
    console.error("Banner edit error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [DELETE] /admin/banners/delete/:id
export const bannerDelete = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("banner-delete");
    
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền xóa banner!" });
      return;
    }

    const updateData: any = {
      deleted: true,
      deletedAt: new Date()
    };

    if (reqAuth.account) {
      updateData.deletedBy = reqAuth.account.id;
    }

    await Banner.updateOne({ _id: req.params.id }, updateData);

    res.json({ code: "success", message: "Xóa banner thành công!" });
  } catch (error) {
    console.error("Banner delete error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [PATCH] /admin/banners/change-status/:id
export const changeStatus = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("banner-edit");
    
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền sửa banner!" });
      return;
    }

    const { status } = req.body;

    const updateData: any = {
      status,
      updateBy: reqAuth.account?.id
    };

    await Banner.updateOne({ _id: req.params.id, deleted: false }, updateData);

    res.json({ code: "success", message: "Cập nhật trạng thái thành công!" });
  } catch (error) {
    console.error("Banner change status error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [POST] /admin/banners/increment-view/:id
export const incrementView = async (req: Request, res: Response) => {
  try {
    await Banner.updateOne(
      { _id: req.params.id, deleted: false },
      { $inc: { view_count: 1 } }
    );

    res.json({ code: "success" });
  } catch (error) {
    console.error("Banner increment view error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [POST] /admin/banners/increment-click/:id
export const incrementClick = async (req: Request, res: Response) => {
  try {
    await Banner.updateOne(
      { _id: req.params.id, deleted: false },
      { $inc: { click_count: 1 } }
    );

    res.json({ code: "success" });
  } catch (error) {
    console.error("Banner increment click error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};
