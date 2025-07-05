const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid'); // For generating tokens

dotenv.config();

const app = express();

// --- Middleware ---
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- Database Connection Pool ---
const dbPool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Test DB connection
dbPool.getConnection((err, connection) => {
    if (err) {
        console.error('Database connection pool error:', err);
        process.exit(1);
    } else {
        console.log('MySQL Connection Pool Ready...');
        connection.release();
    }
});

// Middleware to attach dbPool to request object
app.use((req, res, next) => {
    req.db = dbPool;
    next();
});

// --- Authentication Middleware ---
// This middleware will check for a token in the Authorization header
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Get the token part (Bearer TOKEN)

    if (token == null) {
        // No token provided, unauthorized
        return res.status(401).send('Access Denied: No token provided.');
    }

    // In a real app, you would verify the token here (e.g., JWT.verify, or check against a stored token)
    // For this example, we just check if a token is present.
    // You could add more complex logic here, e.g., check if the token is valid for the user ID.

    // If a token is present, proceed
    next();
};


// --- Import Route Files ---
const transactionRoutes = require('./routes/transactions');
const bankerRoutes = require('./routes/banker');


// --- Individual Routes defined directly in app.js (e.g., /login) ---
app.post('/login', (req, res) => {
    const { email, password } = req.body;
    const db = req.db; // Access dbPool from req.db

    db.query('SELECT * FROM users WHERE email = ?', [email], (err, results) => {
        if (err) {
            console.error('Login DB Error:', err);
            return res.status(500).send('Internal Server Error during login.');
        }

        if (results.length === 0) {
            return res.status(401).send('Login failed. User not found.');
        }

        const user = results[0];

        // IMPORTANT: For actual applications, use bcrypt.compare here
        // if (bcrypt.compareSync(password, user.password)) {
        if (password === user.password) {
            const token = uuidv4(); // Generate a unique token
            // In a real app, you might save this token to the user's record in the DB
            // or issue a JWT with user info.
            res.json({ token, role: user.role, id: user.id });
        } else {
            return res.status(401).send('Invalid password.');
        }
    });
});


// --- Mount Router Files ---
// Apply the authentication middleware to routes that require it.
// For customer-specific transactions, we'll apply `authenticateToken`.
// Note: The /bank routes might need their own separate authentication logic later.
app.use(authenticateToken, transactionRoutes); // <--- Apply authenticateToken here!
app.use('/bank', bankerRoutes); // Banker routes might have different auth needs, so keep separate for now


// --- Root route (optional) ---
app.get('/', (req, res) => {
  res.send('Welcome to the Banking API!');
});


// --- Global Error Handling Middleware ---
app.use((err, req, res, next) => {
    console.error('Global Error Handler:', err.stack);
    res.status(500).send('Something broke on the server!');
});


// --- Start the Server ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});