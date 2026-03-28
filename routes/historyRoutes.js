const express = require("express");
const router = express.Router();
const historyRepository = require("../repositories/historyRepository");


router.get("/:MaKhachHang", async (req, res) => {
  try {
    const { MaKhachHang } = req.params;

    if (!MaKhachHang) {
      return res.status(400).json({ message: "Thiếu thông tin khách hàng" });
    }

    console.log("API /api/history/:MaKhachHang được gọi với:", MaKhachHang);

    const data = await historyRepository.getLichSuDatVeByKhachHang(MaKhachHang);

    if (!data || data.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy lịch sử đặt vé" });
    }

    res.json(data);
  } catch (error) {
    console.error("Lỗi lấy lịch sử đặt vé:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
});

module.exports = router;
