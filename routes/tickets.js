const express = require("express");
const router = express.Router();
const ticketRepository = require("../repositories/ticketRepository");


router.post("/reserve", async (req, res) => {
  try {
    const { MaKhachHang, MaLichChieu, MaGhe } = req.body;

    if (!MaKhachHang || !MaLichChieu || !MaGhe || !Array.isArray(MaGhe) || MaGhe.length === 0) {
      return res.status(400).json({ message: "Thiếu thông tin đặt vé" });
    }

    const giaVe = await ticketRepository.getTicketPrice(MaLichChieu);
    if (giaVe == null) {
      return res.status(404).json({ message: "Không tìm thấy giá vé" });
    }

    const reservedIds = [];

    for (let ghe of MaGhe) {
      const maDatVe = await ticketRepository.reserveTicket(MaKhachHang, MaLichChieu, ghe, giaVe);
      reservedIds.push(maDatVe);
      await ticketRepository.updateSeatStatus(MaLichChieu, ghe);
    }

    const totalAmount = giaVe * MaGhe.length;

    res.json({
      message: "Đặt vé thành công",
      MaDatVe: reservedIds,
      TongTien: totalAmount
    });
  } catch (error) {
    console.error("Lỗi đặt vé:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
});


router.get("/reservation", async (req, res) => {
  try {
    const { MaDatVe } = req.query;
    if (!MaDatVe) return res.status(400).json({ message: "Thiếu MaDatVe" });

    const ids = MaDatVe.split(",").map(id => parseInt(id.trim())).filter(id => !isNaN(id));
    if (ids.length === 0) return res.status(400).json({ message: "MaDatVe không hợp lệ" });

    const invoiceData = await ticketRepository.getInvoiceDetails(ids);
    if (!invoiceData || invoiceData.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy hóa đơn" });
    }

    const first = invoiceData[0];
    const seatList = invoiceData.map(ticket => ticket.SoGhe).join(", ");
    const totalAmount = parseFloat(first.GiaVe) * invoiceData.length;

    const invoice = {
      MaDatVe: ids.join(", "),
      TenPhim: first.TenPhim,
      ThoiGianChieu: first.ThoiGianChieu,
      Ghe: seatList,
      TongTien: totalAmount,
      ThoiGianDat: first.ThoiGianDat
    };

    res.json(invoice);
  } catch (error) {
    console.error("Lỗi lấy hóa đơn:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
});


router.get("/statistics", async (req, res) => {
  try {
    const result = await ticketRepository.getStatistics();
    res.json({
      SoVeDaDat: result.SoVeDaDat || 0,
      TongDoanhThu: result.TongDoanhThu || 0
    });
  } catch (error) {
    console.error("Lỗi lấy thống kê:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
});


router.get("/list", async (req, res) => {
  try {
    const tickets = await ticketRepository.getAllTickets();
    res.json(tickets);
  } catch (error) {
    console.error("Lỗi lấy danh sách vé:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
});


router.get("/history/:MaKhachHang", async (req, res) => {
  try {
    const { MaKhachHang } = req.params;
    if (!MaKhachHang) return res.status(400).json({ message: "Thiếu thông tin khách hàng" });

    const history = await ticketRepository.getBookingHistory(MaKhachHang);
    if (!history || history.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy lịch sử đặt vé" });
    }

    res.json(history);
  } catch (error) {
    console.error("Lỗi lấy lịch sử đặt vé:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
});

module.exports = router;
