const express = require('express');
const { Order, OrderItem, CartItem, Product, User, sequelize } = require('../models');
const jwt = require('jsonwebtoken');
const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';


const authenticateUser = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({
      success: false,
      message: '用户未认证'
    });
  }

  try {
   const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    console.error('Token验证失败:', error);
    return res.status(401).json({
      success: false,
      message: '无效的token'
    });
  }
};

// Get user's orders
router.get('/', authenticateUser, async (req, res) => {
  try {
    const orders = await Order.findAll({
      where: { userId: req.userId },
      include: [{
        model: OrderItem,
        as: 'items',
        include: [{
          model: Product,
          as: 'product',
          attributes: ['id', 'name', 'price', 'imageUrl']
        }]
      }],
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: orders
    });
  } catch (error) {
    console.error('获取订单失败:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
});

// Get specific order
router.get('/:id', authenticateUser, async (req, res) => {
  try {
    const order = await Order.findOne({
      where: { 
        id: req.params.id,
        userId: req.userId
      },
      include: [{
        model: OrderItem,
        as: 'items',
        include: [{
          model: Product,
          as: 'product',
          attributes: ['id', 'name', 'price', 'imageUrl']
        }]
      }]
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: '订单未找到'
      });
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error('获取订单详情失败:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
});

// Create order from cart
router.post('/', authenticateUser, async (req, res) => {
 const transaction = await sequelize.transaction();
  
  try {
    const { shippingAddress } = req.body;
    
    // Get user's cart items
    const cartItems = await CartItem.findAll({
      where: { userId: req.userId },
      include: [{
        model: Product,
        as: 'product'
      }],
      transaction
    });
    
    if (cartItems.length === 0) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: '购物车为空'
      });
    }
    
    // Calculate total amount
    let totalAmount = 0;
    const orderItemsData = [];
    
    for (const item of cartItems) {
      const itemTotal = item.product.price * item.quantity;
      totalAmount += itemTotal;
      
      orderItemsData.push({
        productId: item.productId,
        quantity: item.quantity,
        price: item.product.price
      });
    }
    
    // Create order
    const order = await Order.create({
      userId: req.userId,
      totalAmount,
      shippingAddress
    }, { transaction });
    
    // Create order items
    for (const itemData of orderItemsData) {
      await OrderItem.create({
        ...itemData,
        orderId: order.id
      }, { transaction });
    }
    
    // Clear user's cart
    await CartItem.destroy({
      where: { userId: req.userId }
    }, { transaction });
    
    // Commit transaction
    await transaction.commit();
    
    // Fetch complete order with items
    const completeOrder = await Order.findByPk(order.id, {
      include: [{
        model: OrderItem,
        as: 'items',
        include: [{
          model: Product,
          as: 'product',
          attributes: ['id', 'name', 'price', 'imageUrl']
        }]
      }]
    });
    
    res.status(201).json({
      success: true,
      message: '订单创建成功',
      data: completeOrder
    });
  } catch (error) {
    await transaction.rollback();
    console.error('创建订单失败:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误: ' + error.message
    });
  }
});

module.exports = router;