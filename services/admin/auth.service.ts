import User from "../../models/user.model";
import ForgotPassword from "../../models/forgot-password.model";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const authService = {
  /**
   * Validate login credentials
   */
  validateLogin: async (email: string, password: string) => {
    const user = await User.findOne({ email, deleted: false });
    if (!user) {
      throw new Error("Email không tồn tại!");
    }

    const isMatch = await bcrypt.compare(password, user.password as string);
    if (!isMatch) {
      throw new Error("Mật khẩu không đúng!");
    }

    if (user.status !== "active") {
      throw new Error("Tài khoản chưa được kích hoạt!");
    }

    return user;
  },

  /**
   * Generate JWT token
   */
  generateToken: (payload: any, expiresIn: any = "1d") => {
    return jwt.sign(
      payload,
      (process.env.JWT_SECRET || "fallback") as string,
      { expiresIn }
    );
  },

  /**
   * Verify JWT token
   */
  verifyToken: (token: string) => {
    try {
      return jwt.verify(token, process.env.JWT_SECRET || "fallback");
    } catch (error) {
      return null;
    }
  },

  /**
   * Find forgot password record
   */
  findForgotPassword: async (email: string, otp?: string) => {
    const query: any = { email };
    if (otp) query.otp = otp;
    return await ForgotPassword.findOne(query);
  },

  /**
   * Create forgot password record
   */
  createForgotPassword: async (email: string, otp: string) => {
    const newRecord = new ForgotPassword({ email, otp });
    return await newRecord.save();
  },

  /**
   * Delete forgot password record
   */
  deleteForgotPassword: async (email: string) => {
    return await ForgotPassword.deleteOne({ email });
  },

  /**
   * Reset password
   */
  resetPassword: async (userId: string, password: string) => {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    return await User.updateOne(
      { _id: userId },
      { password: hashedPassword }
    );
  }
};
