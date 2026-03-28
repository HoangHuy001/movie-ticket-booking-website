const express = require("express");
const router = express.Router();
const moment = require("moment");
const qs = require("qs");
const crypto = require("crypto");
const axios = require("axios");

const vnp_TmnCode = "VFKZVFT2";
const vnp_HashSecret = "SY5A92OBUOR97OR8A8TD2Z2233PPWD9I";
const vnp_Url = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";
const vnp_ReturnUrl = "http://10.0.2.2:5000/api/vnpay/return";


function normalizeIp(rawIp) {
  if (!rawIp) return "127.0.0.1";
  let ip = Array.isArray(rawIp) ? rawIp[0] : rawIp;
  ip = String(ip);
  if (ip.startsWith("::ffff:")) ip = ip.replace("::ffff:", "");
  if (ip === "::1") ip = "127.0.0.1";
  return ip;
}

function sortObjectForVNP(obj) {
  const cleaned = {};
  Object.keys(obj || {}).forEach((k) => {
    const cleanKey = String(k).trim();
    const val = obj[k] === undefined || obj[k] === null ? "" : String(obj[k]);
    cleaned[cleanKey] = val.trim();
  });

  const sorted = {};
  Object.keys(cleaned)
    .sort()
    .forEach((k) => {
      const encodedVal = encodeURIComponent(cleaned[k]).replace(/%20/g, "+");
      sorted[k] = encodedVal;
    });
  return sorted;
}

router.post("/create_payment_url", (req, res) => {
  try {
    process.env.TZ = "Asia/Ho_Chi_Minh";
    const date = new Date();
    const createDate = moment(date).format("YYYYMMDDHHmmss");
    const orderId = moment(date).format("DDHHmmss");

    let ipAddr =
      req.headers["x-forwarded-for"] ||
      req.socket?.remoteAddress ||
      req.connection?.remoteAddress ||
      "127.0.0.1";
    ipAddr = normalizeIp(ipAddr);

    const { amount, MaKhachHang, MaLichChieu, MaGhe } = req.body || {};
    const vnp_Amount = Math.round(Number(amount) || 0) * 100;

    const orderData = {
      MaKhachHang,
      MaLichChieu,
      MaGhe,
    };
    const encodedOrderInfo = Buffer.from(JSON.stringify(orderData)).toString("base64");

    const vnp_Params_raw = {
      vnp_Version: "2.1.0",
      vnp_Command: "pay",
      vnp_TmnCode,
      vnp_Locale: "vn",
      vnp_CurrCode: "VND",
      vnp_TxnRef: orderId,
      vnp_OrderInfo: encodedOrderInfo,
      vnp_OrderType: "movie_ticket",
      vnp_Amount: String(vnp_Amount),
      vnp_ReturnUrl,
      vnp_IpAddr: ipAddr,
      vnp_CreateDate: createDate,
    };

    const sortedForSign = sortObjectForVNP(vnp_Params_raw);
    const signData = qs.stringify(sortedForSign, { encode: false });

    const hmac = crypto.createHmac("sha512", vnp_HashSecret);
    const signature = hmac.update(Buffer.from(signData, "utf-8")).digest("hex");

    sortedForSign["vnp_SecureHash"] = signature;
    const paymentUrl = vnp_Url + "?" + qs.stringify(sortedForSign, { encode: false });

    console.log("[CREATE] paymentUrl:", paymentUrl);
    return res.json({ ok: true, paymentUrl });
  } catch (err) {
    console.error("[ERR create_payment_url]", err);
    return res.status(500).json({ ok: false, message: "Server error" });
  }
});

router.get("/return", async (req, res) => {
  try {
    const vnp_Params = { ...(req.query || {}) };
    const secureHashFromQuery = vnp_Params["vnp_SecureHash"];

    delete vnp_Params["vnp_SecureHash"];
    delete vnp_Params["vnp_SecureHashType"];

    const sortedForVerify = sortObjectForVNP(vnp_Params);
    const signData = qs.stringify(sortedForVerify, { encode: false });

    const hmac = crypto.createHmac("sha512", vnp_HashSecret);
    const signed = hmac.update(Buffer.from(signData, "utf-8")).digest("hex");

    if (secureHashFromQuery === signed) {
      const decoded = JSON.parse(Buffer.from(vnp_Params.vnp_OrderInfo, "base64").toString("utf-8"));
      const { MaKhachHang, MaLichChieu, MaGhe } = decoded;
      const gheList = MaGhe ? MaGhe.split(",").map((x) => parseInt(x)) : [];

      try {
        const reserveRes = await axios.post("http://localhost:5000/api/tickets/reserve", {
          MaKhachHang,
          MaLichChieu,
          MaGhe: gheList,
        });
        console.log("Vé đã được cập nhật:", reserveRes.data);
      } catch (err) {
        console.error("Lỗi cập nhật vé:", err.message);
      }

      return res.send(`
        <html><body style="text-align:center;font-family:sans-serif;">
          <h2>Thanh toán thành công!</h2>
          <p>Vé của bạn đã được ghi nhận.</p>
          <a href="yourapp://success" style="color:#007bff;">Quay lại ứng dụng</a>
        </body></html>
      `);
    } else {
      return res.send(`
        <html><body style="text-align:center;font-family:sans-serif;">
          <h2>Xác thực thất bại!</h2>
          <p>Không thể xác minh giao dịch.</p>
        </body></html>
      `);
    }
  } catch (err) {
    console.error("[ERR return]", err);
    return res.status(500).send("Server error");
  }
});

module.exports = router;
