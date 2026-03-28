const sql = require("mssql");

const getLichSuDatVeByKhachHang = async (MaKhachHang) => {
  const pool = await sql.connect();
  const result = await pool
    .request()
    .input("MaKhachHang", sql.Int, MaKhachHang)
    .query(`
      SELECT dv.MaDatVe, dv.NgayDat, dv.TongTien, 
             p.TenPhim, lc.NgayChieu, lc.GioChieu, g.SoGhe 
      FROM DatVe dv
      JOIN LichChieu lc ON dv.MaLichChieu = lc.MaLichChieu
      JOIN Phim p ON lc.MaPhim = p.MaPhim
      JOIN Ve v ON dv.MaDatVe = v.MaDatVe
      JOIN Ghe g ON v.MaGhe = g.MaGhe
      WHERE dv.MaKhachHang = @MaKhachHang
      ORDER BY dv.NgayDat DESC
    `);

  return result.recordset;
};

module.exports = {
  getLichSuDatVeByKhachHang,
};
