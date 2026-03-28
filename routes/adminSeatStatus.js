const express = require("express");
const router = express.Router();
const seatRepo = require("../repositories/seatStatusRepository");

// GET ghế theo lịch chiếu
router.get("/ghe-lich-chieu/:MaLichChieu", async (req, res) => {
  try {
    const data = await seatRepo.getSeatStatusByShowtime(
      Number(req.params.MaLichChieu)
    );
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server" });
  }
});

router.put("/trang-thai/:id", async (req, res) => {
  const { TrangThai } = req.body;

  if (![0, 1, 2].includes(TrangThai)) {
    return res.status(400).json({ message: "Trạng thái không hợp lệ" });
  }

  try {
    const result = await seatRepo.updateSeatStatusById(
      Number(req.params.id),
      TrangThai
    );

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "Không tìm thấy ghế" });
    }

    res.json({ message: "Cập nhật thành công" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server" });
  }
});


module.exports = router;
