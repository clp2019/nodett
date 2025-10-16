const express = require('express');
const { CartItem, Product, User, sequelize } = require('../models'); // Add sequelize here
const jwt = require('jsonwebtoken');
const router = express.Router();

// 在 cart.js 和 orders.js 的顶部添加
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

/// JWT authentication middleware (same as in products.js)
// JWT authentication middleware (same as in products.js)
const authenticateUser = (req, res, next) => {
    console.log('Headers:', req.headers); // Debug line
    const authHeader = req.headers['authorization'];
    console.log('Auth Header:', authHeader); // Debug line
    const token = authHeader && authHeader.split(' ')[1];
    console.log('Extracted Token:', token); // Debug line

    if (!token) {
        return res.status(401).json({
            success: false,
            message: '用户未认证'
        });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        console.log('Decoded Token:', decoded); // Debug line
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
// Get user's cart items
router.get('/', authenticateUser, async (req, res) => {
    try {
        const cartItems = await CartItem.findAll({
            where: { userId: req.userId },
            include: [{
                model: Product,
                as: 'product',
                attributes: ['id', 'name', 'price', 'imageUrl']
            }]
        });

        res.json({
            success: true,
            data: cartItems
        });
    } catch (error) {
        console.error('获取购物车失败:', error);
        res.status(500).json({
            success: false,
            message: '服务器错误'
        });
    }
});

// Add item to cart
// Add item to cart
// Add item to cart (modified to update product quantity)
// Add item to cart (modified to support operations)
router.post('/', authenticateUser, async (req, res) => {
    const { productId, quantity = 1, operation = 'add' } = req.body;
    // operation 可以是 'add', 'set', 'subtract'

    const transaction = await sequelize.transaction();

    try {
        const product = await Product.findByPk(productId, { transaction });
        if (!product) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: '商品未找到'
            });
        }

        let cartItem = await CartItem.findOne({
            where: { userId: req.userId, productId },
            transaction
        });

        if (operation === 'add') {
            // 加法操作：在现有数量基础上增加
            const newQuantity = cartItem ? cartItem.quantity + quantity : quantity;

            // 检查库存是否足够
            if (product.quantity < quantity) {
                await transaction.rollback();
                return res.status(400).json({
                    success: false,
                    message: '库存不足'
                });
            }

            if (cartItem) {
                await cartItem.update({ quantity: newQuantity }, { transaction });
            } else {
                cartItem = await CartItem.create({
                    userId: req.userId,
                    productId,
                    quantity: newQuantity
                }, { transaction });
            }

            // 减少库存
            await product.update({
                quantity: product.quantity - quantity
            }, { transaction });

        } else if (operation === 'set') {
            // 设置操作：直接设置指定数量
            // 检查库存是否足够
            let actualQuantity = quantity;
            if (cartItem) {
                // 如果已存在，计算差值
                const difference = quantity - cartItem.quantity;
                if (difference > 0 && product.quantity < difference) {
                    await transaction.rollback();
                    return res.status(400).json({
                        success: false,
                        message: '库存不足'
                    });
                }
                actualQuantity = quantity;
            } else {
                // 如果不存在，检查是否有足够库存
                if (product.quantity < quantity) {
                    await transaction.rollback();
                    return res.status(400).json({
                        success: false,
                        message: '库存不足'
                    });
                }
            }

            if (cartItem) {
                await cartItem.update({ quantity: actualQuantity }, { transaction });
            } else {
                cartItem = await CartItem.create({
                    userId: req.userId,
                    productId,
                    quantity: actualQuantity
                }, { transaction });
            }

            // 根据操作调整库存
            const inventoryChange = cartItem ? (quantity - cartItem.quantity) : quantity;
            await product.update({
                quantity: product.quantity - inventoryChange
            }, { transaction });

        } else if (operation === 'subtract') {
            // 减法操作：从现有数量中减少
            if (!cartItem) {
                await transaction.rollback();
                return res.status(404).json({
                    success: false,
                    message: '购物车中无此商品'
                });
            }

            const newQuantity = Math.max(0, cartItem.quantity - quantity);
            const actualDecrease = cartItem.quantity - newQuantity;

            if (newQuantity === 0) {
                // 删除购物车项目
                await cartItem.destroy({ transaction });
            } else {
                await cartItem.update({ quantity: newQuantity }, { transaction });
            }

            // 增加库存
            await product.update({
                quantity: product.quantity + actualDecrease
            }, { transaction });

        } else {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: '无效的操作类型'
            });
        }

        // Commit transaction
        await transaction.commit();

        // Fetch updated cart item with product details
        if (operation !== 'subtract' || (cartItem && cartItem.quantity > 0)) {
            const updatedCartItem = await CartItem.findByPk(
                cartItem ? cartItem.id : (await CartItem.findOne({
                    where: { userId: req.userId, productId }
                })).id,
                {
                    include: [{
                        model: Product,
                        as: 'product',
                        attributes: ['id', 'name', 'price', 'imageUrl', 'quantity']
                    }]
                }
            );

            res.status(201).json({
                success: true,
                message: '购物车操作成功',
                data: updatedCartItem
            });
        } else {
            res.status(200).json({
                success: true,
                message: '商品已从购物车移除'
            });
        }

    } catch (error) {
        // Rollback transaction in case of error
        await transaction.rollback();
        console.error('购物车操作失败:', error);
        res.status(500).json({
            success: false,
            message: '服务器错误: ' + error.message
        });
    }
});
// Update cart item quantity (with proper product inventory sync)
router.put('/:id', authenticateUser, async (req, res) => {
    const transaction = await sequelize.transaction();

    try {
        const { quantity } = req.body;

        // Find cart item with associated product
        const cartItem = await CartItem.findOne({
            where: {
                id: req.params.id,
                userId: req.userId
            },
            include: [{
                model: Product,
                as: 'product'
            }],
            transaction
        });

        if (!cartItem) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: '购物车项目未找到'
            });
        }

        // Get original quantity before update
        // 更清晰的实现方式
        // Get original quantity before update
        const originalQuantity = cartItem.quantity;
        const newQuantity = quantity;

        // Handle different scenarios
        if (newQuantity > originalQuantity) {
            // Increasing cart quantity -> decrease product inventory
            const increaseAmount = newQuantity - originalQuantity;

            // Check if enough inventory
            if (cartItem.product.quantity < increaseAmount) {
                await transaction.rollback();
                return res.status(400).json({
                    success: false,
                    message: '库存不足'
                });
            }

            // Decrease product inventory
            await cartItem.product.update({
                quantity: cartItem.product.quantity - increaseAmount
            }, { transaction });

        } else if (newQuantity < originalQuantity) {
            // Decreasing cart quantity -> increase product inventory
            const decreaseAmount = originalQuantity - newQuantity;

            // Increase product inventory
            await cartItem.product.update({
                quantity: cartItem.product.quantity + decreaseAmount
            }, { transaction });
        }
        // If newQuantity === originalQuantity, no inventory change needed

        // Update cart item quantity
        await cartItem.update({ quantity: newQuantity }, { transaction });

        // Commit transaction
        await transaction.commit();

        // Fetch updated item with product details
        const updatedItem = await CartItem.findByPk(cartItem.id, {
            include: [{
                model: Product,
                as: 'product',
                attributes: ['id', 'name', 'price', 'imageUrl', 'quantity']
            }]
        });

        res.json({
            success: true,
            message: '购物车项目已更新',
            data: updatedItem
        });
    } catch (error) {
        // Rollback transaction in case of error
        await transaction.rollback();
        console.error('更新购物车失败:', error);
        res.status(500).json({
            success: false,
            message: '服务器错误: ' + error.message
        });
    }
});

// Remove item from cart (modified to restore product quantity)
router.delete('/:id', authenticateUser, async (req, res) => {
    const transaction = await sequelize.transaction();

    try {
        const cartItem = await CartItem.findOne({
            where: {
                id: req.params.id,
                userId: req.userId
            },
            include: [{
                model: Product,
                as: 'product'
            }],
            transaction
        });

        if (!cartItem) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: '购物车项目未找到'
            });
        }

        // Restore product quantity
        if (cartItem.product) {
            await cartItem.product.update({
                quantity: cartItem.product.quantity + cartItem.quantity
            }, { transaction });
        }

        await cartItem.destroy({ transaction });

        // Commit transaction
        await transaction.commit();

        res.json({
            success: true,
            message: '商品已从购物车移除'
        });
    } catch (error) {
        // Rollback transaction in case of error
        await transaction.rollback();
        console.error('删除购物车项目失败:', error);
        res.status(500).json({
            success: false,
            message: '服务器错误'
        });
    }
});

// Clear user's entire cart (modified to restore product quantities)
router.delete('/', authenticateUser, async (req, res) => {
    const transaction = await sequelize.transaction();

    try {
        // Get all cart items with their products
        const cartItems = await CartItem.findAll({
            where: { userId: req.userId },
            include: [{
                model: Product,
                as: 'product'
            }],
            transaction
        });

        // Restore quantity for each product
        for (const item of cartItems) {
            if (item.product) {
                await item.product.update({
                    quantity: item.product.quantity + item.quantity
                }, { transaction });
            }
        }

        // Delete all cart items
        await CartItem.destroy({
            where: { userId: req.userId }
        }, { transaction });

        // Commit transaction
        await transaction.commit();

        res.json({
            success: true,
            message: '购物车已清空'
        });
    } catch (error) {
        // Rollback transaction in case of error
        await transaction.rollback();
        console.error('清空购物车失败:', error);
        res.status(500).json({
            success: false,
            message: '服务器错误'
        });
    }
});

module.exports = router;