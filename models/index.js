// models/index.js
const { sequelize } = require('../config/database');
const User = require('./user');
const Product = require('./product');
const CartItem = require('./cartItem');
const Order = require('./order');
const OrderItem = require('./orderItem');

// Existing associations
Product.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

User.hasMany(Product, {
  foreignKey: 'userId',
  as: 'products'
});

// New cart associations
CartItem.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

CartItem.belongsTo(Product, {
  foreignKey: 'productId',
  as: 'product'
});

User.hasMany(CartItem, {
  foreignKey: 'userId',
  as: 'cartItems'
});

Product.hasMany(CartItem, {
  foreignKey: 'productId',
  as: 'cartItems'
});

// Add these associations
Order.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

User.hasMany(Order, {
  foreignKey: 'userId',
  as: 'orders'
});

OrderItem.belongsTo(Order, {
  foreignKey: 'orderId',
  as: 'order'
});

Order.hasMany(OrderItem, {
  foreignKey: 'orderId',
  as: 'items'
});

OrderItem.belongsTo(Product, {
  foreignKey: 'productId',
  as: 'product'
});

Product.hasMany(OrderItem, {
  foreignKey: 'productId',
  as: 'orderItems'
});

const syncModels = async () => {
  try {
    await sequelize.sync({ force: false });
    console.log('数据库同步成功!');
  } catch (error) {
    console.error('数据库同步失败!', error);
  }
};

// Make sure this export statement is present and complete
module.exports = { sequelize, User, Product, CartItem, Order, OrderItem, syncModels };