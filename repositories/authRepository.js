const sql = require("../db");


const register = async (HoTen, Email, MatKhau) => {
    const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    if (!gmailRegex.test(Email)) {
        throw new Error("Email không hợp lệ ");
    }
  const check = await sql.query`SELECT * FROM TaiKhoan WHERE Email = ${Email}`;
  if (check.recordset.length > 0) {
    throw new Error("Email đã tồn tại");
  }


  const result = await sql.query`
    INSERT INTO TaiKhoan (HoTen, Email, MatKhau)
    OUTPUT INSERTED.MaKhachHang
    VALUES (${HoTen}, ${Email}, ${MatKhau})
  `;

  return result.recordset[0];
};


const login = async (Email, MatKhau) => {
  const result = await sql.query`SELECT * FROM TaiKhoan WHERE Email = ${Email}`;
  if (result.recordset.length === 0) {
    throw new Error("Email hoặc mật khẩu không đúng");
  }

  const user = result.recordset[0];

  if (user.MatKhau !== MatKhau) {
    throw new Error("Email hoặc mật khẩu không đúng");
  }

  return user;
};

module.exports = {
  register,
  login,
};
