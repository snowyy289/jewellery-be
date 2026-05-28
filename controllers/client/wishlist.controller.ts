import { Request, Response } from "express";
import Wishlist from "../../models/wishlist.model";
import Product from "../../models/product.model";

export const wishlistController = {
  // Lấy danh sách wishlist
  getWishlist: async (req: Request, res: Response) => {
    try {
      const user_id = (req as any).account?._id || (req as any).account?.id || (req as any).user?.id;

      let wishlist = await Wishlist.findOne({ user_id }).populate({
        path: "products.product_id",
        match: { deleted: false, status: "active" }, // Chỉ lấy sản phẩm chưa bị xóa và đang active
      });

      if (!wishlist) {
        wishlist = await Wishlist.create({ user_id, products: [] });
      }

      // Lọc bỏ những sản phẩm đã bị xóa khỏi database (product_id = null sau khi populate match)
      const validProducts = wishlist.products.filter(p => p.product_id !== null);
      
      // Nếu có sự thay đổi (sản phẩm bị xóa), cập nhật lại DB
      if (validProducts.length !== wishlist.products.length) {
        wishlist.products = validProducts as any;
        await wishlist.save();
      }

      res.status(200).json({
        code: 200,
        message: "Lấy danh sách yêu thích thành công",
        data: validProducts
      });
    } catch (error: any) {
      console.error("Get wishlist error:", error);
      res.status(400).json({
        code: 400,
        message: error.message || "Không thể lấy danh sách yêu thích"
      });
    }
  },

  // Thêm / Bỏ yêu thích
  toggleWishlist: async (req: Request, res: Response) => {
    try {
      const user_id = (req as any).account?._id || (req as any).account?.id || (req as any).user?.id;
      const { product_id } = req.body;

      if (!product_id) {
        return res.status(400).json({
          code: 400,
          message: "Thiếu product_id"
        });
      }

      // Kiểm tra sản phẩm có tồn tại không
      const product = await Product.findOne({ _id: product_id, deleted: false, status: "active" });
      if (!product) {
        return res.status(404).json({
          code: 404,
          message: "Sản phẩm không tồn tại hoặc ngừng kinh doanh"
        });
      }

      let wishlist = await Wishlist.findOne({ user_id });

      if (!wishlist) {
        // Tạo mới nếu chưa có
        wishlist = await Wishlist.create({
          user_id,
          products: [{ product_id }]
        });
        return res.status(200).json({
          code: 200,
          message: "Đã thêm vào danh sách yêu thích",
          action: "added",
          data: wishlist.products
        });
      }

      // Đã có wishlist, kiểm tra xem product_id đã có chưa
      const productIndex = wishlist.products.findIndex(
        p => p.product_id.toString() === product_id.toString()
      );

      let action = "";
      if (productIndex !== -1) {
        // Đã tồn tại -> Xóa khỏi danh sách
        wishlist.products.splice(productIndex, 1);
        action = "removed";
      } else {
        // Chưa tồn tại -> Thêm vào danh sách
        wishlist.products.push({ product_id } as any);
        action = "added";
      }

      await wishlist.save();

      res.status(200).json({
        code: 200,
        message: action === "added" ? "Đã thêm vào danh sách yêu thích" : "Đã bỏ khỏi danh sách yêu thích",
        action,
        data: wishlist.products
      });
    } catch (error: any) {
      console.error("Toggle wishlist error:", error);
      res.status(400).json({
        code: 400,
        message: error.message || "Có lỗi xảy ra"
      });
    }
  }
};
