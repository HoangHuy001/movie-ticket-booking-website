const sql = require("mssql");
const db = require("../db");

const getAllShowtimes = async () => {
  const pool = await db.connect();
  const result = await pool.request().query("SELECT * FROM LichChieu");
  return result.recordset;
};

const getShowtimesByMovie = async (MaPhim) => {
  const pool = await db.connect();
  const result = await pool.request()
    .input("MaPhim", sql.Int, MaPhim)
    .query("SELECT * FROM LichChieu WHERE MaPhim = @MaPhim");
  return result.recordset;
};

const insertShowtime = async (MaPhim, MaRap, ThoiGianChieu) => {
  const pool = await db.connect();
  const result = await pool.request()
    .input("MaPhim", sql.Int, MaPhim)
    .input("MaRap", sql.Int, MaRap)
    .input("ThoiGianChieu", sql.DateTime, ThoiGianChieu)
    .query(`
      INSERT INTO LichChieu (MaPhim, MaRap, ThoiGianChieu)
      OUTPUT INSERTED.MaLichChieu
      VALUES (@MaPhim, @MaRap, @ThoiGianChieu)
    `);
  return result.recordset[0].MaLichChieu;
};

const insertSeatsForShowtime = async (MaLichChieu, MaRap) => {
  const pool = await db.connect();
  await pool.request()
    .input("MaLichChieu", sql.Int, MaLichChieu)
    .input("MaRap", sql.Int, MaRap)
    .query(`
      INSERT INTO TrangThaiGhe (MaLichChieu, MaGhe, TrangThai)
      SELECT @MaLichChieu, MaGhe, 0 FROM Ghe WHERE MaRap = @MaRap
    `);
};

const checkShowtimeExists = async (id) => {
  const pool = await db.connect();
  const result = await pool.request()
    .input("id", sql.Int, id)
    .query("SELECT * FROM LichChieu WHERE MaLichChieu = @id");
  return result.recordset.length > 0;
};

const updateShowtime = async (id, MaPhim, MaRap, ThoiGianChieu) => {
  const pool = await db.connect();
  await pool.request()
    .input("id", sql.Int, id)
    .input("MaPhim", sql.Int, MaPhim)
    .input("MaRap", sql.Int, MaRap)
    .input("ThoiGianChieu", sql.DateTime, ThoiGianChieu)
    .query(`
      UPDATE LichChieu
      SET MaPhim = @MaPhim, MaRap = @MaRap, ThoiGianChieu = @ThoiGianChieu
      WHERE MaLichChieu = @id
    `);
};

const deleteShowtime = async (id) => {
  const pool = await db.connect();
  await pool.request()
    .input("id", sql.Int, id)
    .query("DELETE FROM LichChieu WHERE MaLichChieu = @id");
};

module.exports = {
  getAllShowtimes,
  getShowtimesByMovie,
  insertShowtime,
  insertSeatsForShowtime,
  checkShowtimeExists,
  updateShowtime,
  deleteShowtime,
};
