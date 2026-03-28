const sql = require("mssql");
const db = require("../db");

// ======================
// THÊM PHIM
// ======================
const addMovie = async (movie) => {
  const pool = await db.connect();
  await pool.request()
    .input("TenPhim", sql.NVarChar, movie.TenPhim)
    .input("TheLoai", sql.NVarChar, movie.TheLoai)
    .input("ThoiLuong", sql.Int, movie.ThoiLuong)
    .input("NgayPhatHanh", sql.Date, movie.NgayPhatHanh)
    .input("GiaVe", sql.Decimal(10, 2), movie.GiaVe)
    .input("MoTa", sql.NVarChar, movie.MoTa)
    .input("HinhAnh", sql.NVarChar, movie.HinhAnh)
    .input("Trailler", sql.NVarChar, movie.Trailler)
    .query(`
      INSERT INTO Phim (TenPhim, TheLoai, ThoiLuong, NgayPhatHanh, GiaVe, MoTa, HinhAnh, Trailler)
      VALUES (@TenPhim, @TheLoai, @ThoiLuong, @NgayPhatHanh, @GiaVe, @MoTa, @HinhAnh, @Trailler)
    `);
};

// ======================
// CẬP NHẬT PHIM
// ======================
const updateMovie = async (id, movie) => {
  const pool = await db.connect();

  let query = `
    UPDATE Phim SET 
      TenPhim = @TenPhim,
      TheLoai = @TheLoai,
      ThoiLuong = @ThoiLuong,
      NgayPhatHanh = @NgayPhatHanh,
      GiaVe = @GiaVe,
      MoTa = @MoTa
  `;

  if (movie.HinhAnh) query += `, HinhAnh = @HinhAnh`;
  if (movie.Trailler) query += `, Trailler = @Trailler`;

  query += ` WHERE MaPhim = @id`;

  const result = await pool.request()
    .input("id", sql.Int, id)
    .input("TenPhim", sql.NVarChar, movie.TenPhim)
    .input("TheLoai", sql.NVarChar, movie.TheLoai)
    .input("ThoiLuong", sql.Int, movie.ThoiLuong)
    .input("NgayPhatHanh", sql.Date, movie.NgayPhatHanh)
    .input("GiaVe", sql.Decimal(10, 2), movie.GiaVe)
    .input("MoTa", sql.NVarChar, movie.MoTa)
    .input("HinhAnh", sql.NVarChar, movie.HinhAnh)
    .input("Trailler", sql.NVarChar, movie.Trailler)
    .query(query);

  return result.rowsAffected[0];
};

// ======================
// XÓA PHIM
// ======================
const deleteMovie = async (id) => {
  const pool = await db.connect();
  const result = await pool.request()
    .input("id", sql.Int, id)
    .query("DELETE FROM Phim WHERE MaPhim = @id");
  return result.rowsAffected[0];
};

// ======================
// LẤY TẤT CẢ PHIM
// ======================
const getAllMovies = async () => {
  const pool = await db.connect();
  const result = await pool.request()
    .query(`
      SELECT MaPhim, TenPhim, TheLoai, ThoiLuong, NgayPhatHanh, GiaVe, MoTa, HinhAnh, Trailler
      FROM Phim
    `);
  return result.recordset;
};

// ======================
// LẤY PHIM THEO ID
// ======================
const getMovieById = async (id) => {
  const pool = await db.connect();
  const result = await pool.request()
    .input("id", sql.Int, id)
    .query(`
      SELECT MaPhim, TenPhim, TheLoai, ThoiLuong, NgayPhatHanh, GiaVe, MoTa, HinhAnh, Trailler
      FROM Phim 
      WHERE MaPhim = @id
    `);

  return result.recordset[0];
};

module.exports = {
  addMovie,
  updateMovie,
  deleteMovie,
  getAllMovies,
  getMovieById,
};
