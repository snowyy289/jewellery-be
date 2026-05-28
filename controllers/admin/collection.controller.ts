import { Request, Response } from "express";
import { collectionService } from "../../services/admin/collection.service";
import { convertToSlug } from "../../helpers/slug.helper";
import { filterStatusHelper } from "../../helpers/filterStatus.helper";
import { searchHelper } from "../../helpers/search.helper";
import { paginationHelper } from "../../helpers/pagination.helper";

// [GET] /admin/collections
export const index = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("collection-view");
    
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền xem bộ sưu tập!" });
    }

    const searchObject = searchHelper(req.query);
    if (searchObject.regex) {
      req.query.title = searchObject.regex as any;
    }

    const countCollections = await collectionService.count(req.query);
    let objectPagination = paginationHelper(
      {
        currentPage: 1,
        limitItems: 10,
        skip: 0,
        totalPage: 0
      },
      req.query,
      countCollections
    );

    const collections = await collectionService.findAll(req.query, objectPagination);
    const filterStatus = filterStatusHelper(req.query);

    res.status(200).json({ 
      code: 200,
      message: "Get collections successfully",
      data: collections,
      pagination: objectPagination,
      filterStatus: filterStatus
    });
  } catch (error) {
    console.error("Collection index error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [GET] /admin/collections/detail/:id
export const detail = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("collection-view");
    
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền xem bộ sưu tập!" });
    }

    const collection = await collectionService.findById(req.params.id as string);

    if (!collection) {
      return res.status(404).json({ code: 404, message: "Bộ sưu tập không tồn tại!" });
    }

    res.status(200).json({ code: 200, message: "Get collection successfully", data: collection });
  } catch (error) {
    console.error("Collection detail error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [POST] /admin/collections/create
export const createPost = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("collection-create");
    
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền tạo bộ sưu tập!" });
    }

    if (!req.body.position) {
      const count = await collectionService.count({});
      req.body.position = count + 1;
    }

    if (req.body.title) {
      req.body.slug = convertToSlug(req.body.title);
    }

    if (req.body.products && typeof req.body.products === 'string') {
      try {
        req.body.products = JSON.parse(req.body.products);
      } catch (e) {
        req.body.products = [];
      }
    }

    if (reqAuth.account) {
      req.body.createBy = reqAuth.account.id;
      req.body.updateBy = reqAuth.account.id;
    }

    await collectionService.create(req.body);

    res.status(201).json({ code: 201, message: "Tạo bộ sưu tập thành công!" });
  } catch (error: any) {
    console.error("Collection create error:", error);
    res.status(500).json({ code: 500, message: error.message || "Lỗi Server!" });
  }
};

// [PATCH] /admin/collections/edit/:id
export const editPatch = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("collection-edit");
    
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền sửa bộ sưu tập!" });
    }

    if (reqAuth.account) {
      req.body.updateBy = reqAuth.account.id;
    }

    if (req.body.title) {
      req.body.slug = convertToSlug(req.body.title);
    }

    if (req.body.products && typeof req.body.products === 'string') {
      try {
        req.body.products = JSON.parse(req.body.products);
      } catch (e) {
        req.body.products = [];
      }
    }

    await collectionService.update(req.params.id as string, req.body);

    res.status(200).json({ code: 200, message: "Cập nhật bộ sưu tập thành công!" });
  } catch (error: any) {
    console.error("Collection edit error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [DELETE] /admin/collections/delete/:id
export const collectionDelete = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("collection-delete");
    
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền xóa bộ sưu tập!" });
    }

    const updateData: any = {
      deleted: true,
      deletedAt: new Date()
    };

    if (reqAuth.account) {
      updateData.deletedBy = reqAuth.account.id;
    }

    await collectionService.delete(req.params.id as string, updateData);

    res.status(200).json({ code: 200, message: "Xóa bộ sưu tập thành công!" });
  } catch (error) {
    console.error("Collection delete error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [PATCH] /admin/collections/change-status/:id
export const changeStatus = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("collection-edit");
    
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền sửa bộ sưu tập!" });
    }

    const { status } = req.body;

    const updateData: any = {
      status,
      updateBy: reqAuth.account?.id
    };

    await collectionService.update(req.params.id as string, updateData);

    res.status(200).json({ code: 200, message: "Cập nhật trạng thái thành công!" });
  } catch (error) {
    console.error("Collection change status error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};
