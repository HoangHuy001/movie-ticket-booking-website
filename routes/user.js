const express = require("express");
const router = express.Router();
const userRepository = require("../repositories/userRepository");


router.get("/:maKhachHang", async (req, res) => {
  const { maKhachHang } = req.params;

  try {
    const user = await userRepository.getUserById(maKhachHang);
    res.json(user);
  } catch (error) {
    console.error("Lỗi lấy thông tin người dùng:", error);
    res.status(404).json({ message: error.message });
  }
});

module.exports = router;
