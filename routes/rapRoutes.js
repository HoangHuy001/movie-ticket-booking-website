const express = require("express");
const router = express.Router();
const rapRepo = require("../repositories/rapRepository");


router.get("/", async (req, res) => {
  try {
    const raps = await rapRepo.getAllRap();
    res.json(raps);
  } catch (error) {
    console.error("Lỗi lấy danh sách rạp:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
});


router.get("/:id", async (req, res) => {
  try {
    const rap = await rapRepo.getRapById(req.params.id);
    if (!rap) return res.status(404).json({ message: "Không tìm thấy rạp" });
    res.json(rap);
  } catch (error) {
    console.error("Lỗi lấy rạp:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
});


router.post("/", async (req, res) => {
  const { TenRap } = req.body;
  if (!TenRap) return res.status(400).json({ message: "Thiếu thông tin tên rạp" });

  try {
    await rapRepo.addRap(TenRap);
    res.status(201).json({ message: "Thêm rạp thành công!" });
  } catch (error) {
    console.error("Lỗi thêm rạp:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
});


router.put("/:id", async (req, res) => {
  const { TenRap } = req.body;
  if (!TenRap) return res.status(400).json({ message: "Thiếu thông tin tên rạp" });

  try {
    await rapRepo.updateRap(req.params.id, TenRap);
    res.json({ message: "Cập nhật rạp thành công!" });
  } catch (error) {
    console.error("Lỗi cập nhật rạp:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
});


router.delete("/:id", async (req, res) => {
  try {
    await rapRepo.deleteRap(req.params.id);
    res.json({ message: "Xóa rạp thành công!" });
  } catch (error) {
    console.error("Lỗi xóa rạp:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
});

module.exports = router;
