const express = require('express');
const router = express.Router();

router.get('/customer/transactions/:id', (req, res) => {
  const db = req.db;
  const userId = req.params.id;

  db.query(
    'SELECT * FROM Accounts WHERE user_id = ? ORDER BY created_at DESC',
    [userId],
    (err, results) => {
      if (err) {
        console.error('Error fetching transactions:', err);
        return res.status(500).send('Internal Server Error');
      }
      res.json(results);
    }
  );
});

router.post('/customer/deposit', (req, res) => {
  const db = req.db; 
  const { user_id, amount } = req.body;

  if (!user_id || amount === undefined || parseFloat(amount) <= 0) {
    return res.status(400).send('Invalid deposit data: user_id and positive amount are required.');
  }

  db.query(
    'SELECT balance_after FROM Accounts WHERE user_id = ? ORDER BY id DESC LIMIT 1',
    [user_id],
    (err, result) => {
      if (err) {
        console.error('Error fetching last balance (deposit):', err);
        return res.status(500).send('Internal Server Error');
      }

      const currentBalance = result.length > 0 ? parseFloat(result[0].balance_after) : 0;
      const depositAmount = parseFloat(amount);
      const newBalance = currentBalance + depositAmount;

      db.query(
        'INSERT INTO Accounts (user_id, type, amount, balance_after) VALUES (?, "deposit", ?, ?)',
        [user_id, depositAmount, newBalance],
        (err2, insertResult) => { 
          if (err2) {
            console.error('Error inserting deposit:', err2); 
            return res.status(500).send('Internal Server Error');
          }
          res.json({ message: 'Deposit successful!', newBalance: newBalance, transactionId: insertResult.insertId });
        }
      );
    }
  );
});

router.post('/customer/withdraw', (req, res) => {
  const db = req.db;
  const { user_id, amount } = req.body;

  if (!user_id || amount === undefined || parseFloat(amount) <= 0) {
    return res.status(400).send('Invalid withdrawal data: user_id and positive amount are required.');
  }

  db.query(
    'SELECT balance_after FROM Accounts WHERE user_id = ? ORDER BY id DESC LIMIT 1',
    [user_id],
    (err, result) => {
      if (err) {
        console.error('Error fetching last balance (withdraw):', err);
        return res.status(500).send('Internal Server Error');
      }

      const currentBalance = result.length > 0 ? parseFloat(result[0].balance_after) : 0;
      const withdrawalAmount = parseFloat(amount);

      if (withdrawalAmount > currentBalance) {
        return res.status(400).send('Insufficient Funds');
      }

      const newBalance = currentBalance - withdrawalAmount;

      db.query(
        'INSERT INTO Accounts (user_id, type, amount, balance_after) VALUES (?, "withdraw", ?, ?)',
        [user_id, withdrawalAmount, newBalance],
        (err2, insertResult) => {
          if (err2) {
            console.error('Error inserting withdrawal:', err2); 
            return res.status(500).send('Internal Server Error');
          }
          res.json({ message: 'Withdrawal successful!', newBalance: newBalance, transactionId: insertResult.insertId });
        }
      );
    }
  );
});

module.exports = router;