const { Sequelize } = require('sequelize');
require('dotenv').config();

let sequelize;
const dialect = process.env.DB_DIALECT || 'sqlite';

if (dialect === 'mysql') {
  console.log('Database Config: Attempting MySQL connection on host:', process.env.DB_HOST);
  sequelize = new Sequelize(
    process.env.DB_NAME || 'ecommerce_db',
    process.env.DB_USER || 'root',
    process.env.DB_PASSWORD || '',
    {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      dialect: 'mysql',
      logging: false,
      pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000
      }
    }
  );
} else {
  console.log('Database Config: Initializing local SQLite database...');
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: process.env.DB_STORAGE || './database.sqlite',
    logging: false
  });
}

module.exports = sequelize;
