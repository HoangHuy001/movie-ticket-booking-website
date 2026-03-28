const express = require("express");
const cors = require("cors");
const db = require("./db");
const cron = require("node-cron");
const { Server } = require("socket.io");
const http = require("http");


const seatRepo = require("./repositories/seatRepository");

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

app.use("/api/movies", require("./routes/movies"));
app.use("/api/tickets", require("./routes/tickets"));
app.use("/api/showtimes", require("./routes/showtimes"));
app.use("/api/seats", require("./routes/seats"));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/user", require("./routes/user"));
app.use("/api/raps", require("./routes/rapRoutes"));
app.use("/api/movies", require("./routes/search"));
app.use("/api/vnpay", require("./routes/vnpay"));
app.use("/api/admin/seat-status", require("./routes/adminSeatStatus"));

app.get("/", (req, res) => {
  res.send("API Đặt vé xem phim đang chạy!");
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" },
});

const onlineUsers = new Map();

io.on("connection", (socket) => {
  console.log("🔌 Client đã kết nối:", socket.id);

  socket.on("registerUser", (maKhachHang) => {
    onlineUsers.set(maKhachHang, socket.id);
    console.log(`👤 KH ${maKhachHang} -> socket ${socket.id}`);
  });

  socket.on("disconnect", () => {
    for (const [userId, sockId] of onlineUsers.entries()) {
      if (sockId === socket.id) {
        onlineUsers.delete(userId);
        break;
      }
    }
    console.log("❌ Client ngắt kết nối:", socket.id);
  });
});


cron.schedule("* * * * *", async () => {
  try {
    await seatRepo.releaseExpiredSeats();
    console.log(" Đã nhả ghế chờ quá 10 phút");
  } catch (err) {
    console.error(" Lỗi nhả ghế:", err);
  }
});


cron.schedule("* * * * *", async () => {
  try {
    console.log("Kiểm tra lịch chiếu sắp diễn ra...");

    const result = await db.query(`
      SELECT lc.MaLichChieu, lc.ThoiGianChieu, dv.MaKhachHang, p.TenPhim
      FROM LichChieu lc
      JOIN DatVe dv ON lc.MaLichChieu = dv.MaLichChieu
      JOIN Phim p ON lc.MaPhim = p.MaPhim
      WHERE DATEDIFF(MINUTE, GETDATE(), lc.ThoiGianChieu) = 30
    `);

    for (const item of result.recordset) {
      const socketId = onlineUsers.get(item.MaKhachHang);
      if (socketId) {
        io.to(socketId).emit("notifyShowtime", {
          message: `Phim "${item.TenPhim}" sẽ chiếu sau 30 phút!`,
        });
      }
    }
  } catch (err) {
    console.error("❌ Lỗi kiểm tra lịch chiếu:", err);
  }
});

const PORT = 5000;
server.listen(PORT, () => {
  console.log(`Server chạy tại http://localhost:${PORT}`);
});
