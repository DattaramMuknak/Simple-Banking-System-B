const mysql = require('mysql2');
const dotenv = require('dotenv');
dotenv.config();

console.log("Connecting to DB:", process.env.DB_NAME);

const conn = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  port: process.env.DB_PORT || 3307,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

conn.connect((err) => {
  if (err) {
    console.error('MySQL connection error:', err.message);
    return;
  }
  console.log('MySQL Connected...');
});

module.exports = conn;
