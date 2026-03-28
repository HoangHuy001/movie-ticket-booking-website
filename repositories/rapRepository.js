const sql = require("../db");

const getAllRap = async () => {
  const result = await sql.query`SELECT * FROM Rap`;
  return result.recordset;
};

const getRapById = async (id) => {
  const result = await sql.query`SELECT * FROM Rap WHERE MaRap = ${id}`;
  return result.recordset[0];
};

const addRap = async (TenRap) => {
  await sql.query`INSERT INTO Rap (TenRap) VALUES (${TenRap})`;
};

const updateRap = async (id, TenRap) => {
  await sql.query`UPDATE Rap SET TenRap = ${TenRap} WHERE MaRap = ${id}`;
};

const deleteRap = async (id) => {
  await sql.query`DELETE FROM Rap WHERE MaRap = ${id}`;
};

module.exports = { getAllRap, getRapById, addRap, updateRap, deleteRap };
