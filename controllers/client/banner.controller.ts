import { Request, Response } from "express";
import { bannerService } from "../../services/client/banner.service";

// [GET] /client/banners
export const index = async (req: Request, res: Response) => {
  try {
    const banners = await bannerService.findAll(req.query);

    res.json({ 
      code: "success", 
      banners
    });
  } catch (error) {
    console.error("Client banner index error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [POST] /client/banners/track-view/:id
export const trackView = async (req: Request, res: Response) => {
  try {
    await bannerService.incrementStats(req.params.id as string, 'view_count');
    res.json({ code: "success" });
  } catch (error) {
    console.error("Client banner track view error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [POST] /client/banners/track-click/:id
export const trackClick = async (req: Request, res: Response) => {
  try {
    await bannerService.incrementStats(req.params.id as string, 'click_count');
    res.json({ code: "success" });
  } catch (error) {
    console.error("Client banner track click error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};
