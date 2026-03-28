const sql = require("mssql");
const db = require("../db");

const updateSeatStatus = async (MaGhe, MaLichChieu, TrangThai) => {
  const pool = await db.connect();
  return await pool.request()
    .input("MaGhe", sql.Int, MaGhe)
    .input("MaLichChieu", sql.Int, MaLichChieu)
    .input("TrangThai", sql.Int, TrangThai)
    .query(`
      UPDATE TrangThaiGhe
      SET TrangThai = @TrangThai
      WHERE MaGhe = @MaGhe AND MaLichChieu = @MaLichChieu
    `);
};

const getSeatsByShowtime = async (MaLichChieu) => {
  const pool = await db.connect();
  const result = await pool.request()
    .input("MaLichChieu", sql.Int, MaLichChieu)
    .query(`
      SELECT t.MaTrangThaiGhe, t.MaGhe, g.SoGhe, t.MaLichChieu,
             CAST(t.TrangThai AS INT) AS TrangThai
      FROM TrangThaiGhe t
      JOIN Ghe g ON t.MaGhe = g.MaGhe
      WHERE t.MaLichChieu = @MaLichChieu
    `);
  return result.recordset;
};

const insertSeatsForShowtime = async (MaLichChieu, MaRap) => {
  const pool = await db.connect();
  return await pool.request()
    .input("MaLichChieu", sql.Int, MaLichChieu)
    .input("MaRap", sql.Int, MaRap)
    .query(`
      INSERT INTO TrangThaiGhe (MaLichChieu, MaGhe, TrangThai)
      SELECT @MaLichChieu, MaGhe, 0
      FROM Ghe
      WHERE MaRap = @MaRap
    `);
};


const getAllSeats = async (showtimeId = null) => {
  const pool = await db.connect();
  let result;
  if (showtimeId) {
    result = await pool.request()
      .input("MaLichChieu", sql.Int, showtimeId)
      .query(`
        SELECT MaGhe, MaRap, SoGhe
        FROM Ghe
        WHERE MaRap IN (
          SELECT MaRap FROM LichChieu WHERE MaLichChieu = @MaLichChieu
        )
      `);
  } else {
    result = await pool.request().query(`
      SELECT MaGhe, MaRap, SoGhe FROM Ghe
    `);
  }
  return result.recordset;
};

const addSeat = async (MaRap, SoGhe) => {
  const pool = await db.connect();
  await pool.request()
    .input("MaRap", sql.Int, MaRap)
    .input("SoGhe", sql.NVarChar, SoGhe)
    .query("INSERT INTO Ghe (MaRap, SoGhe) VALUES (@MaRap, @SoGhe)");
};

const updateSeat = async (MaGhe, MaRap, SoGhe) => {
  const pool = await db.connect();
  return await pool.request()
    .input("MaGhe", sql.Int, MaGhe)
    .input("MaRap", sql.Int, MaRap)
    .input("SoGhe", sql.NVarChar, SoGhe)
    .query("UPDATE Ghe SET MaRap = @MaRap, SoGhe = @SoGhe WHERE MaGhe = @MaGhe");
};

const deleteSeat = async (MaGhe) => {
  const pool = await db.connect();
  await pool.request()
    .input("MaGhe", sql.Int, MaGhe)
    .query("DELETE FROM Ghe WHERE MaGhe = @MaGhe");
};
const holdSeat = async (MaGhe, MaLichChieu, MaKhachHang) => {
  const pool = await db.connect();
  return await pool.request()
    .input("MaGhe", sql.Int, MaGhe)
    .input("MaLichChieu", sql.Int, MaLichChieu)
    .input("MaKhachHang", sql.Int, MaKhachHang)
    .query(`
      UPDATE TrangThaiGhe
      SET TrangThai = 2,
          ThoiGianGiu = GETDATE(),
          MaKhachHang = @MaKhachHang
      WHERE MaGhe = @MaGhe
        AND MaLichChieu = @MaLichChieu
        AND TrangThai = 0
    `);
};

const releaseExpiredSeats = async () => {
  const pool = await db.connect();
  return await pool.request().query(`
    UPDATE TrangThaiGhe
    SET TrangThai = 0,
        ThoiGianGiu = NULL,
        MaKhachHang = NULL
    WHERE TrangThai = 2
      AND ThoiGianGiu IS NOT NULL
      AND DATEDIFF(MINUTE, ThoiGianGiu, GETDATE()) >= 10
  `);
};


module.exports = {
  updateSeatStatus,
  getSeatsByShowtime,
  insertSeatsForShowtime,
  getAllSeats,
  addSeat,
  updateSeat,
  deleteSeat,
  holdSeat,
  releaseExpiredSeats,
};
