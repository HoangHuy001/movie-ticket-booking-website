const sql = require("../db");

const getUserById = async (MaKhachHang) => {
  const result = await sql.query`
    SELECT MaKhachHang, HoTen, Email
    FROM TaiKhoan
    WHERE MaKhachHang = ${MaKhachHang}
  `;

  if (result.recordset.length === 0) {
    throw new Error("Không tìm thấy người dùng");
  }

  return result.recordset[0];
};

module.exports = {
  getUserById,
};
