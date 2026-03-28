const express = require("express");
const router = express.Router();
const showtimeRepo = require("../repositories/showtimeRepository");


router.get("/", async (req, res) => {
  try {
    let result;
    if (req.query.MaPhim) {
      result = await showtimeRepo.getShowtimesByMovie(req.query.MaPhim);
    } else {
      result = await showtimeRepo.getAllShowtimes();
    }

    
    const showtimes = result.map((s) => ({
      ...s,
      ThoiGianChieu: s.ThoiGianChieu ? new Date(s.ThoiGianChieu).toISOString() : null,
    }));

    res.json(showtimes);
  } catch (error) {
    console.error("Lỗi khi lấy lịch chiếu:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
});


router.post("/", async (req, res) => {
  const { MaPhim, MaRap, ThoiGianChieu } = req.body;
  if (!MaPhim || !MaRap || !ThoiGianChieu) {
    return res.status(400).json({ message: "Thiếu thông tin lịch chiếu" });
  }

  try {
    const MaLichChieu = await showtimeRepo.insertShowtime(MaPhim, MaRap, ThoiGianChieu);
    await showtimeRepo.insertSeatsForShowtime(MaLichChieu, MaRap);

    res.status(201).json({ message: "Thêm lịch chiếu thành công!", id: MaLichChieu });
  } catch (error) {
    console.error("Lỗi khi thêm lịch chiếu:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
});


router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { MaPhim, MaRap, ThoiGianChieu } = req.body;

  try {
    const exists = await showtimeRepo.checkShowtimeExists(id);
    if (!exists) return res.status(404).json({ message: "Không tìm thấy lịch chiếu" });

    await showtimeRepo.updateShowtime(id, MaPhim, MaRap, ThoiGianChieu);
    res.json({ message: "Cập nhật lịch chiếu thành công!" });
  } catch (error) {
    console.error("Lỗi khi cập nhật:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
});


router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const exists = await showtimeRepo.checkShowtimeExists(id);
    if (!exists) return res.status(404).json({ message: "Không tìm thấy lịch chiếu" });

    await showtimeRepo.deleteShowtime(id);
    res.json({ message: "Xóa lịch chiếu thành công!" });
  } catch (error) {
    console.error("Lỗi khi xóa:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
});

module.exports = router;
