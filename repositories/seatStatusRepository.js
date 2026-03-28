const sql = require("mssql");
const db = require("../db");

// ✅ Lấy danh sách ghế theo lịch chiếu
const getSeatStatusByShowtime = async (MaLichChieu) => {
  const pool = await db.connect();
  const result = await pool.request()
    .input("MaLichChieu", sql.Int, MaLichChieu)
    .query(`
      SELECT 
        t.MaTrangThaiGhe,
        t.MaGhe,
        g.SoGhe,
        CAST(t.TrangThai AS INT) AS TrangThai
      FROM TrangThaiGhe t
      JOIN Ghe g ON t.MaGhe = g.MaGhe
      WHERE t.MaLichChieu = @MaLichChieu
      ORDER BY g.SoGhe
    `);

  return result.recordset;
};

// ✅ Update trạng thái ghế (CHỈ 0 / 1)
const updateSeatStatusById = async (MaTrangThaiGhe, TrangThai) => {
  const pool = await db.connect();
  return await pool.request()
    .input("MaTrangThaiGhe", sql.Int, MaTrangThaiGhe)
    .input("TrangThai", sql.Int, TrangThai)
    .query(`
      UPDATE TrangThaiGhe
      SET TrangThai = @TrangThai
      WHERE MaTrangThaiGhe = @MaTrangThaiGhe
    `);
};

module.exports = {
  getSeatStatusByShowtime,
  updateSeatStatusById,
};
