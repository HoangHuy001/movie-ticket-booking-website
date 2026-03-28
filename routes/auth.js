const express = require("express");
const router = express.Router();
const authRepository = require("../repositories/authRepository"); 


router.post("/register", async (req, res) => {
  const { HoTen, Email, MatKhau } = req.body;

  if (!HoTen || !Email || !MatKhau) {
    return res.status(400).json({ message: "Thiếu thông tin đăng ký" });
  }

  try {
    const result = await authRepository.register(HoTen, Email, MatKhau);
    res.json({
      message: "Đăng ký thành công",
      MaKhachHang: result.MaKhachHang,
    });
  } catch (error) {
    console.error("Lỗi đăng ký:", error);
    res.status(400).json({ message: error.message });
  }
});


router.post("/login", async (req, res) => {
  const { Email, MatKhau } = req.body;

  if (!Email || !MatKhau) {
    return res.status(400).json({ message: "Thiếu thông tin đăng nhập" });
  }

  try {
    const user = await authRepository.login(Email, MatKhau);
    res.json({
      message: "Đăng nhập thành công",
      MaKhachHang: user.MaKhachHang,
      HoTen: user.HoTen,
      role: user.role,
    });
  } catch (error) {
    console.error("Lỗi đăng nhập:", error);
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
