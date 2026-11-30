/**
 * RESTFUL API SERVER - BARBERSHOP BOOKING SYSTEM
 * Deployed on Render.com + Neon PostgreSQL Persistence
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
    duration: 25,
    description: "Khăn nóng làm mềm râu, cạo êm ái sát da không rát, dưỡng da với tinh dầu bạc hà.",
    image: "images/caorau.png"
  },
  {
    id: "srv-6",
    name: "Dưỡng Tóc Phục Hồi Chuyên Sâu",
    category: "Chăm sóc",
    price: 120000,
    duration: 40,
    description: "Hấp dầu phục hồi Nano protein cho tóc khô xơ, hư tổn do hóa chất, giúp tóc dày khỏe, giảm gãy rụng rõ rệt.",
    image: "https://images.unsplash.com/photo-1605497788044-5a32c7078486?auto=format&fit=crop&w=600&q=80"
  }
];

const STYLISTS = [
  {
    id: "sty-3",
    name: "Sơn",
    role: "Chủ tiệm (Master Stylist)",
    rating: 5.0,
    reviewsCount: 520,
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    experience: "8 năm kinh nghiệm",
    specialty: "Sidepart 7/3 Hàn Quốc lãng tử, Uốn phồng chân tóc, Kỹ thuật cắt phom chuẩn Master"
  },
  {
    id: "sty-1",
    name: "Đức bếch khăm",
    role: "Senior VIP Barber",
    rating: 4.2,
    reviewsCount: 450,
    avatar: "images/duc-beckham.jpg",
    experience: "10 năm kinh nghiệm",
    specialty: "Classic Pompadour, Undercut vuốt sáp, Tỉa cạo râu chuẩn quý ông Anh Quốc"
  },
  {
    id: "sty-2",
    name: "Hùng ha mét",
    role: "Creative Barber & Colorist",
    rating: 4.5,
    reviewsCount: 380,
    avatar: "images/hunghamet2.jpg",
    experience: "6 năm kinh nghiệm",
    specialty: "Taper Fade sắc nét, Modern Mullet cá tính, Uốn sóng Texture thịnh hành"
  }
];

let fallbackAppointments = [
  {
    id: "BK-8821",
    customerName: "Nguyễn Văn Hùng",
    customerPhone: "0901234567",
    customerEmail: "hung.nguyen@gmail.com",
    stylistId: "sty-3",
    stylistName: "Sơn (Chủ tiệm)",
    services: ["Combo Cắt Gội Massage Đế Vương"],
    date: new Date().toISOString().split("T")[0],
    time: "09:15",
    totalPrice: 160000,
    status: "completed",
    notes: "Tóc mềm, muốn giữ độ dài mái",
    createdAt: new Date().toISOString()
  },
  {
    id: "BK-8822",
    customerName: "Trần Minh Quân",
    customerPhone: "0912345678",
    customerEmail: "quan.tran@gmail.com",
    stylistId: "sty-2",
    stylistName: "Hùng ha mét",
    services: ["Cắt Tóc Tạo Kiểu Barber", "Uốn Tóc Thời Thượng"],
    date: new Date().toISOString().split("T")[0],
    time: "10:00",
    totalPrice: 370000,
    status: "in-progress",
    notes: "Uốn sóng nhẹ tự nhiên",
    createdAt: new Date().toISOString()
  }
];

async function initDatabase() {
  if (!pool) {
    console.warn('[DB] Chưa cấu hình DATABASE_URL, đang dùng In-Memory fallback.');
    return;
  }
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS appointments (
        id VARCHAR(50) PRIMARY KEY,
        customer_name VARCHAR(150) NOT NULL,
        customer_phone VARCHAR(30) NOT NULL,
        customer_email VARCHAR(150),
        stylist_id VARCHAR(50),
        stylist_name VARCHAR(150),
        services JSONB DEFAULT '[]'::jsonb,
        date VARCHAR(20) DEFAULT '2026-11-30',
        time VARCHAR(20) DEFAULT '09:00',
        total_price INTEGER DEFAULT 0,
        status VARCHAR(30) DEFAULT 'confirmed',
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`ALTER TABLE appointments ADD COLUMN IF NOT EXISTS stylist_name VARCHAR(150);`);
    await pool.query(`ALTER TABLE appointments ADD COLUMN IF NOT EXISTS services JSONB DEFAULT '[]'::jsonb;`);
    await pool.query(`ALTER TABLE appointments ADD COLUMN IF NOT EXISTS date VARCHAR(20) DEFAULT '2026-11-30';`);
    await pool.query(`ALTER TABLE appointments ADD COLUMN IF NOT EXISTS time VARCHAR(20) DEFAULT '09:00';`);
    await pool.query(`ALTER TABLE appointments ADD COLUMN IF NOT EXISTS total_price INTEGER DEFAULT 0;`);

    const countRes = await pool.query('SELECT COUNT(*) FROM appointments');
    if (parseInt(countRes.rows[0].count, 10) === 0) {
      for (const a of fallbackAppointments) {
        await pool.query(
          `INSERT INTO appointments (id, customer_name, customer_phone, customer_email, stylist_id, stylist_name, services, date, time, total_price, status, notes, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9, $10, $11, $12, $13)
           ON CONFLICT (id) DO NOTHING`,
          [a.id, a.customerName, a.customerPhone, a.customerEmail, a.stylistId, a.stylistName, JSON.stringify(a.services), a.date, a.time, a.totalPrice, a.status, a.notes, a.createdAt]
        );
      }
    }
    console.log('[Neon PostgreSQL] Kết nối và nâng cấp bảng appointments thành công!');
  } catch (err) {
    console.error('[Neon PostgreSQL] Lỗi khởi tạo DB:', err.message);
  }
}

initDatabase();

function mapRowToAppointment(row) {
  return {
    id: row.id,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    customerEmail: row.customer_email || '',
    stylistId: row.stylist_id || 'any',
    stylistName: row.stylist_name || 'Ngẫu nhiên',
    services: Array.isArray(row.services) ? row.services : [],
    date: row.date || '2026-11-30',
    time: row.time || '09:00',
    totalPrice: Number(row.total_price || 0),
    status: row.status || 'confirmed',
    notes: row.notes || '',
    createdAt: row.created_at
  };
}

app.get('/health', async (req, res) => {
  let dbStatus = 'In-Memory';
  if (pool) {
    try {
      await pool.query('SELECT 1');
      dbStatus = 'Neon PostgreSQL Connected';
    } catch (e) {
      dbStatus = 'DB Error: ' + e.message;
    }
  }
  res.json({
    status: 'UP',
    database: dbStatus,
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

app.get('/api/services', (req, res) => {
  res.json({ success: true, data: SERVICES });
});

app.get('/api/stylists', (req, res) => {
  res.json({ success: true, data: STYLISTS });
});

app.get('/api/appointments', async (req, res) => {
  const { date, status, stylistId, phone } = req.query;
  try {
    let results = [];
    if (pool) {
      const dbRes = await pool.query('SELECT * FROM appointments ORDER BY created_at DESC');
      results = dbRes.rows.map(mapRowToAppointment);
    } else {
      results = [...fallbackAppointments];
    }

    if (date) results = results.filter(a => a.date === date);
    if (status && status !== 'all') results = results.filter(a => a.status === status);
    if (stylistId && stylistId !== 'all') results = results.filter(a => a.stylistId === stylistId);
    if (phone) results = results.filter(a => a.customerPhone === phone);

    res.json({ success: true, count: results.length, data: results });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Lỗi đọc dữ liệu từ DB: ' + err.message });
  }
});

app.post('/api/appointments', async (req, res) => {
  const { id, customerName, customerPhone, customerEmail, stylistId, stylistName, services, date, time, totalPrice, notes } = req.body;

  if (!customerName || !customerPhone || !date || !time) {
    return res.status(400).json({ success: false, message: 'Thiếu thông tin bắt buộc (Tên, SĐT, Ngày, Giờ)!' });
  }

  try {
    const bookingId = id || `BK-${Math.floor(1000 + Math.random() * 9000)}`;
    const newAppointment = {
      id: bookingId,
      customerName,
      customerPhone,
      customerEmail: customerEmail || 'Không có',
      stylistId: stylistId || 'any',
      stylistName: stylistName || 'Ngẫu nhiên',
      services: Array.isArray(services) ? services : [],
      date,
      time,
      totalPrice: Number(totalPrice) || 0,
      status: 'confirmed',
      notes: notes || '',
      createdAt: new Date().toISOString()
    };

    if (pool) {
      const conflictCheck = await pool.query(
        `SELECT id FROM appointments WHERE status != 'cancelled' AND stylist_id = $1 AND date = $2 AND time = $3`,
        [newAppointment.stylistId, date, time]
      );
      if (conflictCheck.rows.length > 0 && newAppointment.stylistId !== 'any') {
        return res.status(409).json({
          success: false,
          message: 'Khung giờ này thợ đã có người đặt trước. Vui lòng chọn giờ hoặc thợ khác!'
        });
      }

      await pool.query(
        `INSERT INTO appointments (id, customer_name, customer_phone, customer_email, stylist_id, stylist_name, services, date, time, total_price, status, notes, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9, $10, $11, $12, $13)
         ON CONFLICT (id) DO UPDATE SET status = EXCLUDED.status`,
        [
          newAppointment.id,
          newAppointment.customerName,
          newAppointment.customerPhone,
          newAppointment.customerEmail,
          newAppointment.stylistId,
          newAppointment.stylistName,
          JSON.stringify(newAppointment.services),
          newAppointment.date,
          newAppointment.time,
          newAppointment.totalPrice,
          newAppointment.status,
          newAppointment.notes,
          newAppointment.createdAt
        ]
      );
    } else {
      fallbackAppointments.unshift(newAppointment);
    }

    res.status(201).json({
      success: true,
      message: 'Đặt lịch thành công và đã lưu vào Neon PostgreSQL!',
      data: newAppointment
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Lỗi lưu lịch hẹn vào DB: ' + err.message });
  }
});

app.patch('/api/appointments/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    if (pool) {
      const result = await pool.query(
        'UPDATE appointments SET status = $1 WHERE id = $2 RETURNING *',
        [status, id]
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Không tìm thấy lịch hẹn!' });
      }
      return res.json({ success: true, message: 'Cập nhật trạng thái thành công', data: mapRowToAppointment(result.rows[0]) });
    } else {
      const apt = fallbackAppointments.find(a => a.id === id);
      if (!apt) return res.status(404).json({ success: false, message: 'Không tìm thấy lịch hẹn!' });
      apt.status = status;
      return res.json({ success: true, message: 'Cập nhật trạng thái thành công', data: apt });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: 'Lỗi cập nhật trạng thái: ' + err.message });
  }
});

app.delete('/api/appointments/:id', async (req, res) => {
  const { id } = req.params;
  try {
    if (pool) {
      const result = await pool.query('DELETE FROM appointments WHERE id = $1 RETURNING id', [id]);
      if (result.rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Không tìm thấy bản ghi!' });
      }
      return res.json({ success: true, message: 'Xóa lịch hẹn thành công' });
    } else {
      fallbackAppointments = fallbackAppointments.filter(a => a.id !== id);
      return res.json({ success: true, message: 'Xóa lịch hẹn thành công' });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: 'Lỗi xóa bản ghi: ' + err.message });
  }
});

app.get('/api/stats', async (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  try {
    let all = [];
    if (pool) {
      const dbRes = await pool.query('SELECT * FROM appointments');
      all = dbRes.rows.map(mapRowToAppointment);
    } else {
      all = fallbackAppointments;
    }
    const todayList = all.filter(a => a.date === today && a.status !== 'cancelled');
    const revenue = todayList.reduce((sum, a) => sum + (a.status === 'completed' ? a.totalPrice : 0), 0);

    res.json({
      success: true,
      data: {
        todayBookings: todayList.length,
        pending: all.filter(a => a.status === 'confirmed').length,
        completed: all.filter(a => a.status === 'completed').length,
        revenueToday: revenue
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get('/', (req, res) => {
  res.send(`
    <html>
      <body style="font-family: sans-serif; padding: 40px; background: #0f172a; color: #f8fafc;">
        <h1 style="color: #f59e0b;">Barber Booking REST API (Neon PostgreSQL)</h1>
        <p>Hệ thống Backend đang chạy trên Cloud Render.com và kết nối Neon DB</p>
        <p>Kiểm tra kết nối DB: <a href="/health" style="color: #60a5fa;">/health</a></p>
      </body>
    </html>
  `);
});

app.listen(PORT, () => {
  console.log(`[Cloud Server] Barber API running on port ${PORT}`);
});
