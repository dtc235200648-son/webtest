/**
- RESTFUL API SERVER - BARBERSHOP BOOKING SYSTEM
- Deployed on Render.com + Neon PostgreSQL Persistence
 */

const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Kết nối Neon PostgreSQL qua biến môi trường DATABASE_URL
const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false }
    })
  : null;

// Dữ liệu dịch vụ & thợ cố định
const SERVICES = [
  {
    id: "srv-1",
    name: "Cắt Tóc Tạo Kiểu Barber",
    category: "Cắt tóc",
    price: 90000,
    duration: 35,
    description: "Tư vấn kiểu tóc phù hợp khuôn mặt, cạo viền sắc nét và sấy tạo kiểu bằng sáp cao cấp.",
    image: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "srv-2",
    name: "Combo Cắt Gội Massage Đế Vương",
    category: "Combo VIP",
    price: 160000,
    duration: 55,
    description: "Trọn gói 7 bước: Rửa mặt, tẩy da chết bã cà phê, hút mụn, massage tai gáy, gội dưỡng sinh và sấy tạo phom vuốt wax.",
    image: "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "srv-3",
    name: "Uốn Tóc Thời Thượng (Texture / Premlock / Foil)",
    category: "Uốn tóc",
    price: 280000,
    duration: 60,
    description: "Uốn phồng chân tóc, tạo sóng nhẹ tự nhiên hoặc uốn con sâu cá tính. Giữ nếp lâu 3-4 tháng.",
    image: "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "srv-4",
    name: "Nhuộm Tóc Màu Thời Trang",
    category: "Nhuộm tóc",
    price: 250000,
    duration: 60,
    description: "Đa dạng tông màu: Nâu tây, Xám khói, Than chì... Thuốc nhuộm hữu cơ an toàn bóng mượt.",
    image: "https://images.unsplash.com/photo-1560869713-7d0a29430803?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "srv-5",
    name: "Cạo Râu Truyền Thống & Xông Tinh Dầu",
    category: "Chăm sóc",
    price: 60000,
