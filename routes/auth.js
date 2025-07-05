const express = require('express');
const router = express.Router();
const db = require('../db');
const { v4: uuidv4 } = require('uuid');

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  db.query('SELECT * FROM Users WHERE email = ?', [email], (err, results) => {
    if (err || results.length === 0) return res.status(401).send('Invalid credentials');
    const user = results[0];

    if (password !== user.password) return res.status(401).send('Invalid password');

    console.log("User Role from DB:", user.role);
    console.log('User record:', user);
    console.log('Sending role:', user.role);

    const token = uuidv4();
    res.json({ token, role: user.role.toLowerCase(), id: user.id }); 
  });
});
module.exports = router;
