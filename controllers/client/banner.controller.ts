import { Request, Response } from "express";
import Banner from "../../models/banner.model";

// [GET] /client/banners
export const index = async (req: Request, res: Response) => {
  try {
    const { position } = req.query;

    let find: any = {
      deleted: false,
      status: 'active'
    };

    // Filter by position
    if (position) {
      find.position = position;
    }

    // Check date range
    const now = new Date();
    find.$or = [
      { start_date: null },
      { start_date: { $lte: now } }
    ];
    find.$and = [
      {
        $or: [
          { end_date: null },
          { end_date: { $gte: now } }
        ]
      }
    ];

    const banners = await Banner.find(find)
      .select('-createBy -updateBy -deletedBy -deleted -deletedAt')
      .sort({ order: 1 })
      .lean();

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
    await Banner.updateOne(
      { _id: req.params.id, deleted: false, status: 'active' },
      { $inc: { view_count: 1 } }
    );

    res.json({ code: "success" });
  } catch (error) {
    console.error("Client banner track view error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [POST] /client/banners/track-click/:id
export const trackClick = async (req: Request, res: Response) => {
  try {
    await Banner.updateOne(
      { _id: req.params.id, deleted: false, status: 'active' },
      { $inc: { click_count: 1 } }
    );

    res.json({ code: "success" });
  } catch (error) {
    console.error("Client banner track click error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};
