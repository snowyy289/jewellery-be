import { Request, Response } from "express";
import User from "../../models/user.model";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { sendMail } from "../../helpers/mail.helper";
import ForgotPassword from "../../models/forgot-password.model";
import { generateRandomNumber } from "../../helpers/generate.helper";

export const loginPost = async (req: Request, res: Response) => {
  try {
    const { email, password, rememberPassword } = req.body;
    const existAccount = await User.findOne({ email, deleted: false });
    if (!existAccount) {
      res.json({ code: "error", message: "Email không tồn tại!" });
      return;
    }

    const isMatch = await bcrypt.compare(password, existAccount.password as string);
    if (!isMatch) {
      res.json({ code: "error", message: "Mật khẩu không đúng!" });
      return;
    }

    if (existAccount.status !== "active") {
      res.json({ code: "error", message: "Tài khoản chưa được kích hoạt!" });
      return;
    }

    // Tạo JWT
    const token = jwt.sign(
      { id: existAccount._id, email: existAccount.email, role_id: existAccount.role_id },
      process.env.JWT_SECRET || "fallback",
      { expiresIn: rememberPassword ? "30d" : "1d" }
    );

    res.json({
      code: "success",
      message: "Đăng nhập tài khoản thành công!",
      token: token
    });
  } catch (error) {
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

export const forgotPasswordPost = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    // Kiểm tra xem email có tồn tại trong hệ thống không
    const existAccount = await User.findOne({ email, deleted: false });
    if (!existAccount) {
      res.json({ code: "error", message: "Email không tồn tại trong hệ thống" });
      return;
    }

    // Kiểm tra email đã tồn tại trong ForgotPassword chưa
    const existEmailForgotPassword = await ForgotPassword.findOne({ email });
    if (existEmailForgotPassword) {
      res.json({ code: "error", message: "Vui lòng gửi lại sau 5 phút" });
      return;
    }

    // Tạo mã OTP
    const otp = generateRandomNumber(6);
    const newRecord = new ForgotPassword({ email, otp });
    await newRecord.save();

    // Gửi mã OTP qua email cho người dùng tự động
    const subject = "Mã OTP lấy lại mật khẩu";
    const content = `Mã OTP của bạn là <b style="color: green;">${otp}</b>. Mã OTP có hiệu lực trong 5 phút, vui lòng không cung cấp cho bất kỳ ai.`;
    await sendMail(email, subject, content);

    res.json({ code: "success", message: "Đã gửi otp qua email" });
  } catch (error) {
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

export const otpPasswordPost = async (req: Request, res: Response) => {
  try {
    const { email, otp } = req.body;
    const existRecord = await ForgotPassword.findOne({ otp: otp, email: email });
    if (!existRecord) {
      res.json({ code: "error", message: "Mã OTP không chính xác" });
      return;
    }

    const account = await User.findOne({ email: email });
    if (!account) {
      res.json({ code: "error", message: "User không tồn tại!" });
      return;
    }

    const token = jwt.sign(
      { id: account._id, email: account.email },
      process.env.JWT_SECRET || "fallback",
      { expiresIn: "1d" }
    );

    res.json({ code: "success", message: "Xác thực OTP thành công!", token: token });
  } catch (error) {
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

export const resetPasswordPost = async (req: Request, res: Response) => {
  try {
    const { password } = req.body;

    // Sử dụng mã token gửi lên theo dạng Authorization Bearer 
    // Do không lưu qua cookie nên code phải truyền token thẳng vào Request 
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.json({ code: "error", message: "Không tìm thấy token xác thực!" });
      return;
    }

    const token = authHeader.split(" ")[1];
    let decoded: any;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback");
    } catch (err) {
      res.json({ code: "error", message: "Token không hợp lệ hoặc đã hết hạn!" });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    await User.updateOne(
      { _id: decoded.id },
      { password: hashedPassword }
    );

    await ForgotPassword.deleteOne({ email: decoded.email });

    res.json({ code: "success", message: "Đổi mật khẩu thành công!" });
  } catch (error) {
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

export const logoutPost = async (req: Request, res: Response) => {
  res.json({ code: "success", message: "Đăng xuất thành công!" });
};
