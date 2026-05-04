import { Request, Response } from "express";
import { authService } from "../../services/admin/auth.service";
import { sendMail } from "../../helpers/mail.helper";
import { generateRandomNumber } from "../../helpers/generate.helper";
import { userService } from "../../services/admin/user.service";

export const loginPost = async (req: Request, res: Response) => {
  try {
    const { email, password, rememberPassword } = req.body;
    
    try {
      const user = await authService.validateLogin(email, password);
      
      const token = authService.generateToken(
        { id: user._id, email: user.email, role_id: user.role_id },
        rememberPassword ? "30d" : "1d"
      );

      res.json({
        code: "success",
        message: "Đăng nhập tài khoản thành công!",
        token: token
      });
    } catch (validateError: any) {
      res.json({ code: "error", message: validateError.message });
    }
  } catch (error) {
    console.error("Login error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

export const forgotPasswordPost = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    const existAccount = await userService.findByEmail(email);
    
    if (!existAccount) {
      res.json({ code: "error", message: "Email không tồn tại trong hệ thống" });
      return;
    }

    const existEmailForgotPassword = await authService.findForgotPassword(email);
    if (existEmailForgotPassword) {
      res.json({ code: "error", message: "Vui lòng gửi lại sau 5 phút" });
      return;
    }

    const otp = generateRandomNumber(6);
    await authService.createForgotPassword(email, otp);

    const subject = "Mã OTP lấy lại mật khẩu";
    const content = `Mã OTP của bạn là <b style="color: green;">${otp}</b>. Mã OTP có hiệu lực trong 5 phút, vui lòng không cung cấp cho bất kỳ ai.`;
    await sendMail(email, subject, content);

    res.json({ code: "success", message: "Đã gửi otp qua email" });
  } catch (error) {
    console.error("Forgot password error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

export const otpPasswordPost = async (req: Request, res: Response) => {
  try {
    const { email, otp } = req.body;
    const existRecord = await authService.findForgotPassword(email, otp);
    
    if (!existRecord) {
      res.json({ code: "error", message: "Mã OTP không chính xác" });
      return;
    }

    const account = await userService.findByEmail(email);
    if (!account) {
      res.json({ code: "error", message: "User không tồn tại!" });
      return;
    }

    const token = authService.generateToken({ id: account._id, email: account.email });

    res.json({ code: "success", message: "Xác thực OTP thành công!", token: token });
  } catch (error) {
    console.error("OTP check error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

export const resetPasswordPost = async (req: Request, res: Response) => {
  try {
    const { password } = req.body;
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.json({ code: "error", message: "Không tìm thấy token xác thực!" });
      return;
    }

    const token = authHeader.split(" ")[1];
    const decoded: any = authService.verifyToken(token);
    
    if (!decoded) {
      res.json({ code: "error", message: "Token không hợp lệ hoặc đã hết hạn!" });
      return;
    }

    await authService.resetPassword(decoded.id, password);
    await authService.deleteForgotPassword(decoded.email);

    res.json({ code: "success", message: "Đổi mật khẩu thành công!" });
  } catch (error) {
    console.error("Reset password error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

export const logoutPost = async (req: Request, res: Response) => {
  res.json({ code: "success", message: "Đăng xuất thành công!" });
};
