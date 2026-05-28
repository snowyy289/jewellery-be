import { Router } from "express";
import multer from "multer";
import * as cloudinaryHelper from "../../helpers/cloudinary.helper";
import * as controller from "../../controllers/admin/article.controller";
import * as validate from "../../validations/admin/article.validation";
import * as uploadCloud from "../../middlewares/admin/upload-cloudinary.middleware";
import { verifyToken } from "../../middlewares/auth.middleware";

const router = Router();
const upload = multer({ 
  storage: cloudinaryHelper.storage('article-images'),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
    files: 11 // max 11 files (1 thumbnail + 10 images)
  },
  fileFilter: (req, file, cb) => {
    // Accept images only
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Chỉ chấp nhận file ảnh!'));
    }
    cb(null, true);
  }
});

router.get("/", verifyToken, controller.index);
router.get("/detail/:id", verifyToken, controller.detail);

// Test endpoint without file upload
router.post("/test", verifyToken, (req, res) => {
  console.log("Test endpoint hit!");
  console.log("Body:", req.body);
  res.json({ code: "success", message: "Test OK!" });
});

// Handle multer errors
const handleMulterError = (err: any, req: any, res: any, next: any) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.json({ code: "error", message: "File quá lớn! Giới hạn 10MB." });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.json({ code: "error", message: "Quá nhiều file! Tối đa 11 file." });
    }
    return res.json({ code: "error", message: `Lỗi upload: ${err.message}` });
  }
  if (err) {
    return res.json({ code: "error", message: err.message || "Lỗi upload file!" });
  }
  next();
};

router.post("/create", 
  verifyToken, 
  (req, res, next) => {
    console.log("=== ARTICLE CREATE REQUEST ===");
    console.log("Headers:", req.headers['content-type']);
    
    // Make upload optional - only process if files exist
    const uploadMiddleware = upload.fields([
      { name: 'thumbnail', maxCount: 1 },
      { name: 'images', maxCount: 10 }
    ]);
    
    uploadMiddleware(req, res, (err) => {
      if (err) {
        console.error("Multer error:", err);
        return handleMulterError(err, req, res, next);
      }
      console.log("Upload middleware passed");
      console.log("Body keys after multer:", req.body ? Object.keys(req.body) : 'no body');
      console.log("Files:", req.files ? Object.keys(req.files) : 'no files');
      next();
    });
  },
  uploadCloud.upload, 
  validate.articleCreatePost, 
  controller.createPost
);

router.patch("/edit/:id", 
  verifyToken, 
  (req, res, next) => {
    // Make upload optional - only process if files exist
    const uploadMiddleware = upload.fields([
      { name: 'thumbnail', maxCount: 1 },
      { name: 'images', maxCount: 10 }
    ]);
    
    uploadMiddleware(req, res, (err) => {
      if (err) {
        return handleMulterError(err, req, res, next);
      }
      next();
    });
  },
  uploadCloud.upload, 
  validate.articleEditPatch, 
  controller.editPatch
);

router.patch("/test-edit/:id", 
  (req, res, next) => {
    // Make upload optional - only process if files exist
    const uploadMiddleware = upload.fields([
      { name: 'thumbnail', maxCount: 1 },
      { name: 'images', maxCount: 10 }
    ]);
    
    uploadMiddleware(req, res, (err) => {
      if (err) {
        return handleMulterError(err, req, res, next);
      }
      next();
    });
  },
  uploadCloud.upload, 
  validate.articleEditPatch, 
  controller.editPatch
);

router.patch("/change-status/:id", verifyToken, controller.changeStatus);
router.delete("/delete/:id", verifyToken, controller.articleDelete);
router.post("/increment-view/:id", controller.incrementView);

export default router;
