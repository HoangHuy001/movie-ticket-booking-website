const express = require("express");
const router = express.Router();
const db = require("../db"); // Kết nối database


router.get("/", (req, res) => {
  db.query("SELECT * FROM Functions", (err, results) => {
    if (err) return res.status(500).json({ message: "Lỗi server" });
    res.json(results);
  });
});


router.post("/functions", (req, res) => {
  const { name } = req.body;
  db.query("INSERT INTO Functions (name) VALUES (?)", [name], (err, result) => {
    if (err) return res.status(500).json({ message: "Lỗi server" });
    res.json({ message: "Thêm thành công", id: result.insertId });
  });
});


router.delete("/functions/:id", (req, res) => {
  db.query("DELETE FROM Functions WHERE id = ?", [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ message: "Lỗi server" });
    res.json({ message: "Xóa thành công" });
  });
});

module.exports = router;
