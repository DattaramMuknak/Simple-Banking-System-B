const db = require('../db');

module.exports = {
  findByEmail: (email, callback) => {
    db.query('SELECT * FROM Users WHERE email = ?', [email], callback);
  },
  findById: (id, callback) => {
    db.query('SELECT * FROM Users WHERE id = ?', [id], callback);
  }
};
