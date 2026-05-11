import { Request, Response } from "express";
import { bannerService } from "../../services/admin/banner.service";
import { filterStatusHelper } from "../../helpers/filterStatus.helper";
import { searchHelper } from "../../helpers/search.helper";
import { paginationHelper } from "../../helpers/pagination.helper";

// [GET] /admin/banners
export const index = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("banner-view");
    
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền xem banner!" });
    }

    // Search by title
    const searchObject = searchHelper(req.query);
    if (searchObject.regex) {
      req.query.title = searchObject.regex as any;
    }

    // Pagination
    const countBanners = await bannerService.count(req.query);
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

    const banners = await bannerService.findAll(req.query, objectPagination);

    // Filter Status (for UI)
    const filterStatus = filterStatusHelper(req.query);

    res.status(200).json({ 
      code: 200,
      message: "Get banners successfully",
      data: banners,
      pagination: objectPagination,
      filterStatus: filterStatus
    });
  } catch (error) {
    console.error("Banner index error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [GET] /admin/banners/detail/:id
export const detail = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("banner-view");
    
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền xem banner!" });
    }

    const banner = await bannerService.findById(req.params.id as string);

    if (!banner) {
      return res.status(404).json({ code: 404, message: "Banner không tồn tại!" });
    }

    res.status(200).json({ code: 200, message: "Get banner successfully", data: banner });
  } catch (error) {
    console.error("Banner detail error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [POST] /admin/banners/create
export const createPost = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("banner-create");
    
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền tạo banner!" });
    }

    // Auto-assign order if not provided
    if (!req.body.order) {
      const count = await bannerService.count({ position: req.body.position || 'home-slider' });
      req.body.order = count + 1;
    }

    // Set audit fields
    if (reqAuth.account) {
      req.body.createBy = reqAuth.account.id;
      req.body.updateBy = reqAuth.account.id;
    }

    await bannerService.create(req.body);

    res.status(201).json({ code: 201, message: "Tạo banner thành công!" });
  } catch (error: any) {
    console.error("Banner create error:", error);
    res.status(500).json({ code: 500, message: error.message || "Lỗi Server!" });
  }
};

// [PATCH] /admin/banners/edit/:id
export const editPatch = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("banner-edit");
    
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền sửa banner!" });
    }

    // Set updateBy field
    if (reqAuth.account) {
      req.body.updateBy = reqAuth.account.id;
    }

    await bannerService.update(req.params.id as string, req.body);

    res.status(200).json({ code: 200, message: "Cập nhật banner thành công!" });
  } catch (error: any) {
    console.error("Banner edit error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [DELETE] /admin/banners/delete/:id
export const bannerDelete = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("banner-delete");
    
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền xóa banner!" });
    }

    const updateData: any = {
      deleted: true,
      deletedAt: new Date()
    };

    if (reqAuth.account) {
      updateData.deletedBy = reqAuth.account.id;
    }

    await bannerService.delete(req.params.id as string, updateData);

    res.status(200).json({ code: 200, message: "Xóa banner thành công!" });
  } catch (error) {
    console.error("Banner delete error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [PATCH] /admin/banners/change-status/:id
export const changeStatus = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("banner-edit");
    
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền sửa banner!" });
    }

    const { status } = req.body;

    const updateData: any = {
      status,
      updateBy: reqAuth.account?.id
    };

    await bannerService.update(req.params.id as string, updateData);

    res.status(200).json({ code: 200, message: "Cập nhật trạng thái thành công!" });
  } catch (error) {
    console.error("Banner change status error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [POST] /admin/banners/increment-view/:id
export const incrementView = async (req: Request, res: Response) => {
  try {
    await bannerService.incrementStats(req.params.id as string, 'view_count');
    res.status(200).json({ code: 200, message: "Increment view successfully" });
  } catch (error) {
    console.error("Banner increment view error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [POST] /admin/banners/increment-click/:id
export const incrementClick = async (req: Request, res: Response) => {
  try {
    await bannerService.incrementStats(req.params.id as string, 'click_count');
    res.status(200).json({ code: 200, message: "Increment click successfully" });
  } catch (error) {
    console.error("Banner increment click error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};
