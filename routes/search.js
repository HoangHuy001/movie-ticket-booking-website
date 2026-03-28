const express = require('express');
const router = express.Router();
const sql = require('../db'); 


router.get('/movies', async (req, res) => {
    const { searchQuery } = req.query;
  
    try {
      let query = 'SELECT * FROM Phim';
      if (searchQuery) {
        query += ` WHERE TenPhim LIKE '%${searchQuery}%'`; // Tìm phim có tên chứa từ khóa
      }
  
      const result = await sql.query(query);
      res.json(result.recordset); // Trả về danh sách phim
    } catch (err) {
      console.error('Lỗi tìm kiếm phim:', err);
      res.status(500).json({ message: 'Lỗi server' });
    }
  });
  

module.exports = router;
