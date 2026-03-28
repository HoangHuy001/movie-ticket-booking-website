const express = require("express");
const router = express.Router();
const seatRepo = require("../repositories/seatRepository");


router.put("/trang-thai/:id", async (req, res) => {
  const { id } = req.params;
  const { MaLichChieu, TrangThai } = req.body;

  if (!MaLichChieu || (TrangThai !== 0 && TrangThai !== 1)) {
    return res.status(400).json({ message: "Thiếu thông tin MaLichChieu hoặc TrangThai không hợp lệ" });
  }

  try {
    const result = await seatRepo.updateSeatStatus(id, MaLichChieu, TrangThai);
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "Không tìm thấy ghế cần cập nhật!" });
    }
    res.json({ message: "Cập nhật trạng thái ghế thành công!" });
  } catch (error) {
    console.error("Lỗi cập nhật trạng thái ghế:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
});


router.get("/ghe-lich-chieu/:MaLichChieu", async (req, res) => {
  try {
    const seats = await seatRepo.getSeatsByShowtime(req.params.MaLichChieu);
    res.json(seats);
  } catch (error) {
    console.error("Lỗi lấy danh sách ghế:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
});


router.post("/ghe-lich-chieu", async (req, res) => {
  const { MaLichChieu, MaRap } = req.body;
  try {
    await seatRepo.insertSeatsForShowtime(MaLichChieu, MaRap);
    res.json({ message: "Thêm ghế lịch chiếu thành công!" });
  } catch (error) {
    console.error("Lỗi thêm ghế lịch chiếu:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
});


router.get("/Ghe", async (req, res) => {
  try {
    const seats = await seatRepo.getAllSeats(req.query.showtimeId);
    res.json(seats);
  } catch (error) {
    console.error("Lỗi lấy danh sách ghế:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
});


router.post("/Ghe", async (req, res) => {
  const { MaRap, SoGhe } = req.body;
  if (!MaRap || !SoGhe) {
    return res.status(400).json({ message: "Thiếu thông tin MaRap hoặc SoGhe" });
  }

  try {
    await seatRepo.addSeat(MaRap, SoGhe);
    res.status(201).json({ message: "Thêm ghế thành công!" });
  } catch (error) {
    console.error("Lỗi khi thêm ghế:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
});


router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { MaRap, SoGhe } = req.body;

  if (!MaRap || !SoGhe) {
    return res.status(400).json({ message: "Thiếu thông tin MaRap hoặc SoGhe" });
  }

  try {
    await seatRepo.updateSeat(id, MaRap, SoGhe);
    res.json({ message: "Cập nhật thông tin ghế thành công!" });
  } catch (error) {
    console.error("Lỗi khi cập nhật thông tin ghế:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
});


router.delete("/:id", async (req, res) => {
  try {
    await seatRepo.deleteSeat(req.params.id);
    res.json({ message: "Xóa ghế thành công!" });
  } catch (error) {
    console.error("Lỗi khi xóa ghế:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
});
router.put("/giu-ghe/:maGhe", async (req, res) => {
  const { maGhe } = req.params;
  const { MaLichChieu, MaKhachHang } = req.body;

  const result = await seatRepo.holdSeat(
    maGhe,
    MaLichChieu,
    MaKhachHang
  );

  if (result.rowsAffected[0] === 0) {
    return res.status(409).json({
      message: "Ghế đã được giữ hoặc đặt",
    });
  }

  res.json({ message: "Giữ ghế thành công (10 phút)" });
});


module.exports = router;
