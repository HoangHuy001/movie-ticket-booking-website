const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const movieRepo = require("../repositories/movieRepository");


const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, "uploads/images/");
    } else if (file.mimetype.startsWith("video/")) { 
      cb(null, "uploads/videos/");
    } else {
      cb(new Error("Chỉ cho phép upload ảnh và video"));
    }
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});


const upload = multer({ storage });


router.post(
  "/",
  upload.fields([
    { name: "HinhAnh", maxCount: 1 },
    { name: "Trailler", maxCount: 1 }
  ]),
  async (req, res) => {
    try {
      const { TenPhim, TheLoai, ThoiLuong, NgayPhatHanh, GiaVe, MoTa } = req.body;

      const HinhAnh = req.files["HinhAnh"]
        ? `/uploads/images/${req.files["HinhAnh"][0].filename}`
        : null;

      const Trailler = req.files["Trailler"]
        ? `/uploads/videos/${req.files["Trailler"][0].filename}`
        : null;
      if (!TenPhim || !TheLoai || !ThoiLuong || !NgayPhatHanh || !GiaVe || !MoTa) {
        return res.status(400).json({ error: "Vui lòng điền đầy đủ thông tin phim" });
      }

      await movieRepo.addMovie({
        TenPhim,
        TheLoai,
        ThoiLuong,
        NgayPhatHanh,
        GiaVe,
        MoTa,
        HinhAnh,
        Trailler
      });

      res.json({ message: "Thêm phim thành công!" });
    } catch (err) {
      console.error("Lỗi thêm phim:", err);
      res.status(500).json({ error: err.message });
    }
  }
);


router.put(
  "/:id",
  upload.fields([
    { name: "HinhAnh", maxCount: 1 },
    { name: "Trailler", maxCount: 1 }
  ]),
  async (req, res) => {
    try {
      const { TenPhim, TheLoai, ThoiLuong, NgayPhatHanh, GiaVe, MoTa } = req.body;

      const HinhAnh = req.files["HinhAnh"]
        ? `/uploads/images/${req.files["HinhAnh"][0].filename}`
        : null;

      const Trailler = req.files["Trailler"]
        ? `/uploads/videos/${req.files["Trailler"][0].filename}`
        : null;

      const updated = await movieRepo.updateMovie(req.params.id, {
        TenPhim,
        TheLoai,
        ThoiLuong,
        NgayPhatHanh,
        GiaVe,
        MoTa,
        HinhAnh,
        Trailler
      });

      if (!updated)
        return res.status(404).json({ error: "Phim không tồn tại" });

      res.json({ message: "Cập nhật phim thành công!" });
    } catch (err) {
      console.error("Lỗi cập nhật phim:", err);
      res.status(500).json({ error: err.message });
    }
  }
);


router.delete("/:id", async (req, res) => {
  try {
    const deleted = await movieRepo.deleteMovie(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Phim không tồn tại" });
    res.json({ message: "Xóa phim thành công!" });
  } catch (err) {
    console.error("Lỗi xóa phim:", err);
    res.status(500).json({ error: err.message });
  }
});


router.get("/", async (req, res) => {
  try {
    const movies = await movieRepo.getAllMovies();
    res.json(movies);
  } catch (err) {
    console.error("Lỗi lấy danh sách phim:", err);
    res.status(500).json({ error: err.message });
  }
});


router.get("/:id", async (req, res) => {
  try {
    const movie = await movieRepo.getMovieById(req.params.id);
    if (!movie) return res.status(404).json({ error: "Phim không tồn tại" });
    res.json(movie);
  } catch (err) {
    console.error("Lỗi lấy phim:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
