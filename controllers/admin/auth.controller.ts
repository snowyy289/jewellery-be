import { Request, Response } from "express";
import { authService } from "../../services/admin/auth.service";
import { sendMail } from "../../helpers/mail.helper";
import { generateRandomNumber } from "../../helpers/generate.helper";
import { userService } from "../../services/admin/user.service";

export const loginPost = async (req: Request, res: Response) => {
  try {
    const { email, password, rememberPassword } = req.body;
    
    console.log("🔐 [BACKEND] Login request received:", { email });
    
    try {
      const user = await authService.validateLogin(email, password);
      console.log("✅ [BACKEND] User validated:", { id: user._id, email: user.email });
      
      const token = authService.generateToken(
        { id: user._id, email: user.email, role_id: user.role_id },
        rememberPassword ? "30d" : "1d"
      );
      console.log("🔑 [BACKEND] Token generated");

      // Return user info (without password)
      const userInfo = {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        role_id: user.role_id,
        status: user.status
      };

      const response = {
        code: 200,
        message: "Đăng nhập tài khoản thành công!",
        token: token,
        user: userInfo
      };
      
      console.log("📦 [BACKEND] Sending response:", {
        code: response.code,
        codeType: typeof response.code,
        hasToken: !!response.token,
        hasUser: !!response.user,
        message: response.message
      });

      res.status(200).json(response);
    } catch (validateError: any) {
      console.log("❌ [BACKEND] Validation error:", validateError.message);
      res.status(401).json({ code: 401, message: validateError.message });
    }
  } catch (error) {
    console.error("💥 [BACKEND] Login error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

export const forgotPasswordPost = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    const existAccount = await userService.findByEmail(email);
    
    if (!existAccount) {
      return res.status(404).json({ code: 404, message: "Email không tồn tại trong hệ thống" });
    }

    const existEmailForgotPassword = await authService.findForgotPassword(email);
    if (existEmailForgotPassword) {
      return res.status(400).json({ code: 400, message: "Vui lòng gửi lại sau 5 phút" });
    }

    const otp = generateRandomNumber(6);
    await authService.createForgotPassword(email, otp);

    const subject = "Mã OTP lấy lại mật khẩu";
    const content = `Mã OTP của bạn là <b style="color: green;">${otp}</b>. Mã OTP có hiệu lực trong 5 phút, vui lòng không cung cấp cho bất kỳ ai.`;
    await sendMail(email, subject, content);

    res.status(200).json({ code: 200, message: "Đã gửi otp qua email" });
  } catch (error) {
    console.error("Forgot password error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

export const otpPasswordPost = async (req: Request, res: Response) => {
  try {
    const { email, otp } = req.body;
    const existRecord = await authService.findForgotPassword(email, otp);
    
    if (!existRecord) {
      return res.status(400).json({ code: 400, message: "Mã OTP không chính xác" });
    }

    const account = await userService.findByEmail(email);
    if (!account) {
      return res.status(404).json({ code: 404, message: "User không tồn tại!" });
    }

    const token = authService.generateToken({ id: account._id, email: account.email });

    res.status(200).json({ code: 200, message: "Xác thực OTP thành công!", token: token });
  } catch (error) {
    console.error("OTP check error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

export const resetPasswordPost = async (req: Request, res: Response) => {
  try {
    const { password } = req.body;
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ code: 401, message: "Không tìm thấy token xác thực!" });
    }

    const token = authHeader.split(" ")[1];
    const decoded: any = authService.verifyToken(token);
    
    if (!decoded) {
      return res.status(401).json({ code: 401, message: "Token không hợp lệ hoặc đã hết hạn!" });
    }

    await authService.resetPassword(decoded.id, password);
    await authService.deleteForgotPassword(decoded.email);

    res.status(200).json({ code: 200, message: "Đổi mật khẩu thành công!" });
  } catch (error) {
    console.error("Reset password error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

export const logoutPost = async (req: Request, res: Response) => {
  res.status(200).json({ code: 200, message: "Đăng xuất thành công!" });
};
