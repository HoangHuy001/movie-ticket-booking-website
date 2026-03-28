const sql = require("mssql");

const config = {
  user: "sa", 
  password: "sa", 
  server: "127.0.0.1", 
  database: "DatVeXemPhim", 
  options: {
    encrypt: false, 
    trustServerCertificate: true, 
  },
  port: 1433, 
};

// Kết nối đến SQL Server
const pool = new sql.ConnectionPool(config);
pool
  .connect()
  .then(() => console.log("Kết nối SQL Server thành công!"))
  .catch((err) => console.error("Lỗi kết nối SQL Server:", err));

module.exports = pool;
