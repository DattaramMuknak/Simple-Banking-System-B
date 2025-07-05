const express = require('express');
const router = express.Router();

router.get('/balances', (req, res) => {
  const db = req.db;
  const query = `
    SELECT a.user_id, a.balance_after, a.type AS last_transaction_type, a.amount AS last_transaction_amount, a.created_at AS last_transaction_date
    FROM Accounts a
    INNER JOIN (
        SELECT user_id, MAX(created_at) AS max_created_at
        FROM Accounts
        GROUP BY user_id
    ) AS latest_tx
    ON a.user_id = latest_tx.user_id AND a.created_at = latest_tx.max_created_at
    ORDER BY a.user_id ASC;
  `;

  db.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching all balances in banker.js:', err);
      return res.status(500).send('Error fetching all balances.');
    }
    res.json(results);
  });
});

router.get('/transactions/all', (req, res) => {
  const db = req.db;
  db.query(
    'SELECT id, user_id, type, amount, balance_after, created_at FROM Accounts ORDER BY created_at DESC',
    (err, results) => {
      if (err) {
        console.error('Error fetching all transactions:', err);
        return res.status(500).send('Error fetching all transactions.');
      }
      res.json(results);
    }
  );
});

router.get('/customer-transactions/:id', (req, res) => {
  const db = req.db; 
  const userId = req.params.id;
  if (!userId) {
    return res.status(400).send('User ID is required.');
  }

  db.query(
    'SELECT id, user_id, type, amount, balance_after, created_at FROM Accounts WHERE user_id = ? ORDER BY created_at DESC',
    [userId],
    (err, results) => {
      if (err) {
        console.error(`Error fetching transactions for user ${userId}:`, err);
        return res.status(500).send('Error fetching specific customer transactions.');
      }
      res.json(results);
    }
  );
});

module.exports = router;