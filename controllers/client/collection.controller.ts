import { Request, Response } from "express";
import { collectionService } from "../../services/client/collection.service";
import { paginationHelper } from "../../helpers/pagination.helper";

// [GET] /client/collections
export const index = async (req: Request, res: Response) => {
  try {
    const collections = await collectionService.findAll();
    res.json({ code: "success", collections });
  } catch (error) {
    console.error("Client collections index error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [GET] /client/collections/featured
export const featured = async (req: Request, res: Response) => {
  try {
    const collections = await collectionService.findFeatured(4);
    res.json({ code: "success", collections });
  } catch (error) {
    console.error("Client collections featured error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [GET] /client/collections/detail/:slug
export const detail = async (req: Request, res: Response) => {
  try {
    const collection = await collectionService.findBySlug(req.params.slug as string);

    if (!collection) {
      return res.json({ code: "error", message: "Bộ sưu tập không tồn tại!" });
    }

    // Pagination for products
    const limitItems = req.query.limit ? parseInt(req.query.limit as string) : 12;
    const countProducts = await collectionService.countProductsByIds(collection.products as any[] || [], req.query);
    const objectPagination = paginationHelper(
      {
        currentPage: 1,
        limitItems: limitItems,
        skip: 0,
        totalPage: 0
      },
      req.query,
      countProducts
    );

    const products = await collectionService.findProductsByIds(collection.products as any[] || [], req.query, objectPagination);

    res.json({ 
      code: "success", 
      collection,
      products,
      pagination: objectPagination
    });
  } catch (error) {
    console.error("Client collection detail error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};
