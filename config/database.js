const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME || 'your-local-db-name',
  process.env.DB_USER || 'your-local-db-user',
  process.env.DB_PASSWORD || 'your-local-db-password',
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: 'mysql',
    port: process.env.DB_PORT || 3306,
    logging: false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

// 测试数据库连接
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('MySQL连接成功！');
  } catch (error) {
    console.error('无法连接到数据库:', error);
  }
};

module.exports = { sequelize, testConnection };