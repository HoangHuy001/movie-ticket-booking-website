const sql = require("mssql");
const db = require("../db");

const reserveTicket = async (MaKhachHang, MaLichChieu, MaGhe, giaVe) => {
  const pool = await db.connect();
  const result = await pool.request()
    .input("MaKhachHang", sql.Int, MaKhachHang)
    .input("MaLichChieu", sql.Int, MaLichChieu)
    .input("MaGhe", sql.Int, MaGhe)
    .input("TongTien", sql.Money, giaVe)
    .query(`
      INSERT INTO DatVe (MaKhachHang, MaLichChieu, MaGhe, ThoiGianDat, TongTien)
      OUTPUT INSERTED.MaDatVe
      VALUES (@MaKhachHang, @MaLichChieu, @MaGhe, GETDATE(), @TongTien)
    `);
  return result.recordset[0].MaDatVe;
};

const updateSeatStatus = async (MaLichChieu, MaGhe) => {
  const pool = await db.connect();
  const result = await pool.request()
    .input("MaLichChieu", sql.Int, MaLichChieu)
    .input("MaGhe", sql.Int, MaGhe)
    .query(`
      SELECT TOP 1 MaTrangThaiGhe
      FROM TrangThaiGhe
      WHERE MaGhe = @MaGhe AND MaLichChieu = @MaLichChieu
      ORDER BY MaTrangThaiGhe DESC
    `);

  if (result.recordset.length === 0) return null;

  const MaTrangThaiGhe = result.recordset[0].MaTrangThaiGhe;

  await pool.request()
    .input("MaTrangThaiGhe", sql.Int, MaTrangThaiGhe)
    .query(`
      UPDATE TrangThaiGhe
      SET TrangThai = 1
      WHERE MaTrangThaiGhe = @MaTrangThaiGhe
    `);

  return MaTrangThaiGhe;
};

const getTicketPrice = async (MaLichChieu) => {
  const pool = await db.connect();
  const result = await pool.request()
    .input("MaLichChieu", sql.Int, MaLichChieu)
    .query(`
      SELECT p.GiaVe
      FROM Phim p
      JOIN LichChieu l ON p.MaPhim = l.MaPhim
      WHERE l.MaLichChieu = @MaLichChieu
    `);
  return result.recordset.length > 0 ? result.recordset[0].GiaVe : null;
};

const getInvoiceDetails = async (ids) => {
  const pool = await db.connect();
  const idList = ids.map(id => parseInt(id)).filter(id => !isNaN(id));
  const result = await pool.request()
    .query(`
      SELECT d.MaDatVe, d.MaKhachHang, d.MaLichChieu, g.SoGhe, d.ThoiGianDat, d.TongTien,
             l.ThoiGianChieu, p.TenPhim, p.GiaVe
      FROM DatVe d
      JOIN LichChieu l ON d.MaLichChieu = l.MaLichChieu
      JOIN Phim p ON l.MaPhim = p.MaPhim
      JOIN Ghe g ON d.MaGhe = g.MaGhe
      WHERE d.MaDatVe IN (${idList.join(",")})
    `);
  return result.recordset;
};

const getStatistics = async () => {
  const pool = await db.connect();
  const result = await pool.request().query(`
    SELECT COUNT(*) AS SoVeDaDat, SUM(TongTien) AS TongDoanhThu FROM DatVe
  `);
  return result.recordset[0];
};

const getAllTickets = async () => {
  const pool = await db.connect();
  const result = await pool.request().query(`
    SELECT d.MaDatVe, k.MaKhachHang, p.TenPhim, d.MaGhe, d.TongTien, d.ThoiGianDat
    FROM DatVe d
    JOIN TaiKhoan k ON d.MaKhachHang = k.MaKhachHang
    JOIN LichChieu l ON d.MaLichChieu = l.MaLichChieu
    JOIN Phim p ON l.MaPhim = p.MaPhim
    ORDER BY d.ThoiGianDat DESC
  `);
  return result.recordset;
};

const getBookingHistory = async (MaKhachHang) => {
  const pool = await db.connect();
  const result = await pool.request()
    .input("MaKhachHang", sql.Int, MaKhachHang)
    .query(`
      SELECT d.MaDatVe, d.MaKhachHang, g.SoGhe AS Ghe, d.TongTien, d.ThoiGianDat,
             p.TenPhim, l.ThoiGianChieu, r.TenRap
      FROM DatVe d
      JOIN LichChieu l ON d.MaLichChieu = l.MaLichChieu
      JOIN Phim p ON l.MaPhim = p.MaPhim
      JOIN Rap r ON l.MaRap = r.MaRap
      LEFT JOIN Ghe g ON d.MaGhe = g.MaGhe
      WHERE d.MaKhachHang = @MaKhachHang
      ORDER BY d.ThoiGianDat DESC
    `);
  return result.recordset;
};

module.exports = {
  reserveTicket,
  updateSeatStatus,
  getTicketPrice,
  getInvoiceDetails,
  getStatistics,
  getAllTickets,
  getBookingHistory
};