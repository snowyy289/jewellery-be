import 'dotenv/config'; // Must be first
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import morgan from 'morgan';
import adminRoutes from './routers/admin/index.route';
import clientRoutes from './routers/client/index.route';
import * as database from './config/database';
import { Server } from 'socket.io';
import { chatSocket } from './sockets/chat.socket';

// 1. Cấu hình lấy dữ liệu từ file .env
dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// 2. Cài đặt các phần mềm trung gian (Middleware)
app.use(express.json({ limit: '50mb' })); // Tăng giới hạn JSON payload
app.use(express.urlencoded({ extended: true, limit: '50mb' })); // Tăng giới hạn form data
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:3001',
    'https://evil-radios-stick.loca.lt',
    process.env.FRONTEND_URL || '',
    process.env.LOCALTUNNEL_URL || ''
  ].filter(Boolean) as string[],
  credentials: true
})); // Cho phép Frontend truy cập vào Backend
app.use(morgan('dev'));  // Ghi nhật ký các yêu cầu gửi đến Server

// 3. Routes
app.use("/api/admin", adminRoutes);
app.use("/api/client", clientRoutes);

// 4. Kết nối Database từ file config
database.connect();

// 5. Auto-sync permissions on startup (optional - comment out if not needed)
// import Permission from './models/permission.model';
// import { permissionList } from './config/permisstion';
// setTimeout(async () => {
//   try {
//     console.log("Auto-syncing permissions...");
//     // Add your sync logic here if needed
//   } catch (error) {
//     console.error("Permission sync error:", error);
//   }
// }, 2000);

// 6. Khởi động Server
const server = app.listen(PORT, () => {
  console.log(`Server đang chạy tại: http://localhost:${PORT}`);
});

// 7. Khởi tạo Socket.IO
const io = new Server(server, {
  cors: {
    origin: [
      'http://localhost:3000',
      'http://localhost:3001',
      'https://evil-radios-stick.loca.lt',
      process.env.FRONTEND_URL || '',
      process.env.LOCALTUNNEL_URL || ''
    ].filter(Boolean) as string[],
    methods: ["GET", "POST"],
    credentials: true
  }
});
chatSocket(io);

// 8. Tăng timeout cho các request upload file (5 phút)
server.timeout = 300000; // 5 minutes
server.keepAliveTimeout = 300000;
server.headersTimeout = 310000;