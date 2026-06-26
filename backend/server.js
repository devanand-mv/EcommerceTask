const express = require('express');
const cors = require('cors');
require('dotenv').config();
const sequelize = require('./config/db');
// Import models to register their associations
require('./models');

const app = express();
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders', require('./routes/orders'));

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    dialect: sequelize.options.dialect,
    database: sequelize.options.dialect === 'sqlite' ? 'SQLite' : process.env.DB_NAME
  });
});

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await sequelize.authenticate();
    console.log(`Database (${sequelize.options.dialect}) connected successfully.`);
    
    // Sync tables. 'alter: true' adjusts tables to match the schema definitions safely.
    await sequelize.sync({ alter: true });
    console.log('Database models synchronized successfully.');

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
      console.log(`Health endpoint available at http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error('CRITICAL: Failed to start backend server:', error.message);
    if (process.env.DB_DIALECT === 'mysql') {
      console.log('\n=========================================');
      console.log('MYSQL CONNECTION ERROR:');
      console.log('1. Make sure you have created the schema: CREATE DATABASE IF NOT EXISTS ' + (process.env.DB_NAME || 'ecommerce_db') + ';');
      console.log('2. Check your credentials in backend/.env (DB_USER, DB_PASSWORD, DB_HOST).');
      console.log('3. Alternatively, switch to SQLite by setting DB_DIALECT=sqlite in backend/.env.');
      console.log('=========================================\n');
    }
    process.exit(1);
  }
}

start();
