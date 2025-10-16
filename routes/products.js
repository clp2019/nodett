// // routes/products.js
// const express = require('express');
// const jwt = require('jsonwebtoken');
// const { Product, User } = require('../models');
// const upload = require('../middleware/upload');
// const router = express.Router();

// // JWT authentication middleware
// const authenticateUser = (req, res, next) => {
//     const authHeader = req.headers['authorization'];
//     const token = authHeader && authHeader.split(' ')[1];

//     if (!token) {
//         return res.status(401).json({
//             success: false,
//             message: '用户未认证'
//         });
//     }

//     try {
//         const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
//         req.userId = decoded.userId;
//         next();
//     } catch (error) {
//         console.error('Token验证失败:', error);
//         return res.status(401).json({
//             success: false,
//             message: '无效的token'
//         });
//     }
// };

// // Get all products with pagination, search, filtering, and sorting
// // Get all products with pagination, search, filtering, and sorting
// router.get('/', async (req, res) => {
//     try {
//         // Pagination parameters
//         const page = parseInt(req.query.page) || 1;
//         const limit = parseInt(req.query.limit) || 10;
//         const offset = (page - 1) * limit;

//         // Search parameters
//         const search = req.query.search || '';

//         // Price range parameters
//         const minPrice = parseFloat(req.query.minPrice) || 0;
//         const maxPrice = parseFloat(req.query.maxPrice) || Number.MAX_VALUE;

//         // Sorting parameters
//         const sortBy = req.query.sortBy || 'createdAt';
//         const sortOrder = req.query.sortOrder === 'asc' ? 'ASC' : 'DESC';

//         // Build where conditions
//         const whereConditions = {
//             price: {
//                 [require('sequelize').Op.between]: [minPrice, maxPrice]
//             }
//         };

//         // Add search condition if provided
//         if (search) {
//             whereConditions[require('sequelize').Op.or] = [
//                 { name: { [require('sequelize').Op.like]: `%${search}%` } },
//                 { description: { [require('sequelize').Op.like]: `%${search}%` } }
//             ];
//         }

//         // Query products with pagination
//         const { count, rows: products } = await Product.findAndCountAll({
//             where: whereConditions,
//             order: [[sortBy, sortOrder]],
//             limit: limit,
//             offset: offset
//         });

//         // Calculate total pages
//         const totalPages = Math.ceil(count / limit);

//         res.json({
//             success: true,
//             data: products,
//             pagination: {
//                 currentPage: page,
//                 totalPages: totalPages,
//                 totalItems: count,
//                 itemsPerPage: limit
//             }
//         });
//     } catch (error) {
//         console.error('获取商品列表失败:', error);
//         res.status(500).json({
//             success: false,
//             message: '服务器错误'
//         });
//     }
// });

// // Get a specific product (public)
// router.get('/:id', async (req, res) => {
//     try {
//         const product = await Product.findOne({
//             where: {
//                 id: req.params.id
//             }
//         });

//         if (!product) {
//             return res.status(404).json({
//                 success: false,
//                 message: '商品未找到'
//             });
//         }

//         res.json({
//             success: true,
//             data: product
//         });
//     } catch (error) {
//         console.error('获取商品详情失败:', error);
//         res.status(500).json({
//             success: false,
//             message: '服务器错误'
//         });
//     }
// });

// // Create a new product with image upload
// // router.post('/', authenticateUser, upload.single('image'), async (req, res) => {
// //     try {
// //         console.log('Received request body:', req.body);
// //         console.log('Received file:', req.file);

// //         const { name, price, quantity, description, isFavorite } = req.body;

// //         // Check required fields
// //         if (!name || !price || !quantity) {
// //             return res.status(400).json({
// //                 success: false,
// //                 message: '缺少必要参数: name, price, quantity'
// //             });
// //         }

// //         // Calculate total
// //         const total = parseFloat(price) * parseInt(quantity);

// //         // Handle image URL
// //         // 创建商品时
// //         let imageUrl = null;
// //         if (req.file) {
// //             imageUrl = req.file.path; // Cloudinary URL
// //         }
// //         else {
// //             console.log('No file uploaded');
// //         }

// //         const product = await Product.create({
// //             name,
// //             price: parseFloat(price),
// //             quantity: parseInt(quantity),
// //             total,
// //             description,
// //             imageUrl,
// //             isFavorite: isFavorite === 'true' || isFavorite === true,
// //             userId: req.userId
// //         });

// //         res.status(201).json({
// //             success: true,
// //             message: '商品创建成功',
// //             data: product
// //         });
// //     } catch (error) {
// //         console.error('创建商品失败:', error);
// //         res.status(500).json({
// //             success: false,
// //             message: '服务器错误: ' + error.message
// //         });
// //     }
// // });

// // Create a new product with image upload
// router.post('/', authenticateUser, upload.single('image'), async (req, res) => {
//     try {
//         console.log('Received request body:', req.body);
//         console.log('Received file:', req.file);

//         const { name, price, quantity, description, isFavorite } = req.body;

//         // 检查必要字段
//         if (!name || !price || !quantity) {
//             return res.status(400).json({
//                 success: false,
//                 message: '缺少必要参数: name, price, quantity'
//             });
//         }

//         // 计算总价
//         const total = parseFloat(price) * parseInt(quantity);

//         // 图片处理（Cloudinary URL）
//         let imageUrl = null;
//         if (req.file) {
//             imageUrl = req.file.path; // Cloudinary 上传返回的 URL
//         }

//         const product = await Product.create({
//             name,
//             price: parseFloat(price),
//             quantity: parseInt(quantity),
//             total,
//             description,
//             imageUrl,
//             isFavorite: isFavorite === 'true' || isFavorite === true,
//             userId: req.userId
//         });

//         res.status(201).json({
//             success: true,
//             message: '商品创建成功',
//             data: product
//         });
//     } catch (error) {
//         console.error('创建商品失败:', error);
//         res.status(500).json({
//             success: false,
//             message: '服务器错误: ' + error.message
//         });
//     }
// });


// // Delete a product
// router.delete('/:id', authenticateUser, async (req, res) => {
//     try {
//         const product = await Product.findOne({
//             where: {
//                 id: req.params.id
//             }
//         });

//         if (!product) {
//             return res.status(404).json({
//                 success: false,
//                 message: '商品未找到'
//             });
//         }

//         await product.destroy();

//         res.json({
//             success: true,
//             message: '商品删除成功'
//         });
//     } catch (error) {
//         console.error('删除商品失败:', error);
//         res.status(500).json({
//             success: false,
//             message: '服务器错误'
//         });
//     }
// });

// // Toggle favorite status
// router.patch('/:id/favorite', authenticateUser, async (req, res) => {
//     try {
//         const product = await Product.findOne({
//             where: {
//                 id: req.params.id,
//                 userId: req.userId
//             }
//         });

//         if (!product) {
//             return res.status(404).json({
//                 success: false,
//                 message: '商品未找到'
//             });
//         }

//         await product.update({
//             isFavorite: !product.isFavorite
//         });

//         res.json({
//             success: true,
//             message: `商品已${product.isFavorite ? '添加到' : '从'}收藏夹中移除`,
//             data: {
//                 isFavorite: product.isFavorite
//             }
//         });
//     } catch (error) {
//         console.error('更新收藏状态失败:', error);
//         res.status(500).json({
//             success: false,
//             message: '服务器错误'
//         });
//     }
// });

// // Update a product
// // Update a product
// router.put('/:id', authenticateUser, upload.single('image'), async (req, res) => {
//     try {
//         const product = await Product.findOne({
//             where: {
//                 id: req.params.id
//             }
//         });

//         if (!product) {
//             return res.status(404).json({
//                 success: false,
//                 message: '商品未找到'
//             });
//         }

//         const { name, price, quantity, description, isFavorite } = req.body;

//         // 计算总价
//         const total = price !== undefined
//             ? parseFloat(price) * (quantity !== undefined ? parseInt(quantity) : product.quantity)
//             : product.price * (quantity !== undefined ? parseInt(quantity) : product.quantity);

//         // 处理图片 URL（Cloudinary）
//         let imageUrl = product.imageUrl; // 保留原图片
//         if (req.file) {
//             imageUrl = req.file.path; // Cloudinary 返回的 URL
//         }

//         // 更新商品
//         await product.update({
//             name: name || product.name,
//             price: price !== undefined ? parseFloat(price) : product.price,
//             quantity: quantity !== undefined ? parseInt(quantity) : product.quantity,
//             total,
//             description: description || product.description,
//             imageUrl,
//             isFavorite: isFavorite !== undefined ? (isFavorite === 'true' || isFavorite === true) : product.isFavorite
//         });

//         res.json({
//             success: true,
//             message: '商品更新成功',
//             data: product
//         });
//     } catch (error) {
//         console.error('更新商品失败:', error);
//         res.status(500).json({
//             success: false,
//             message: '服务器错误: ' + error.message
//         });
//     }
// });



// module.exports = router;


// routes/products.js
// routes/products.js
const express = require('express');
const jwt = require('jsonwebtoken');
const { Product } = require('../models');
const upload = require('../middleware/upload');
const router = express.Router();
const { Op } = require('sequelize');

// JWT authentication middleware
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
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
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

// 获取商品列表（分页、搜索、价格区间、排序）
router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;
        const search = req.query.search || '';
        const minPrice = parseFloat(req.query.minPrice) || 0;
        const maxPrice = parseFloat(req.query.maxPrice) || Number.MAX_VALUE;
        const sortBy = req.query.sortBy || 'createdAt';
        const sortOrder = req.query.sortOrder === 'asc' ? 'ASC' : 'DESC';

        const whereConditions = {
            price: { [Op.between]: [minPrice, maxPrice] }
        };

        if (search) {
            whereConditions[Op.or] = [
                { name: { [Op.like]: `%${search}%` } },
                { description: { [Op.like]: `%${search}%` } }
            ];
        }

        const { count, rows: products } = await Product.findAndCountAll({
            where: whereConditions,
            order: [[sortBy, sortOrder]],
            limit,
            offset
        });

        res.json({
            success: true,
            data: products,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(count / limit),
                totalItems: count,
                itemsPerPage: limit
            }
        });
    } catch (error) {
        console.error('获取商品列表失败:', error);
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

// 获取单个商品详情（公开）
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);
        if (!product) {
            return res.status(404).json({ success: false, message: '商品未找到' });
        }
        res.json({ success: true, data: product });
    } catch (error) {
        console.error('获取商品详情失败:', error);
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

// 创建商品
router.post('/', authenticateUser, upload.single('image'), async (req, res) => {
    try {
        const { name, price, quantity, description, isFavorite } = req.body;

        if (!name || !price || !quantity) {
            return res.status(400).json({ success: false, message: '缺少必要参数: name, price, quantity' });
        }

        const total = parseFloat(price) * parseInt(quantity);

        let imageUrl = req.file ? req.file.path : null; // Cloudinary URL

        const product = await Product.create({
            name,
            price: parseFloat(price),
            quantity: parseInt(quantity),
            total,
            description,
            imageUrl,
            isFavorite: isFavorite === 'true' || isFavorite === true,
            userId: req.userId
        });

        res.status(201).json({ success: true, message: '商品创建成功', data: product });
    } catch (error) {
        console.error('创建商品失败:', error);
        res.status(500).json({ success: false, message: '服务器错误: ' + error.message });
    }
});

// 删除商品
router.delete('/:id', authenticateUser, async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);
        if (!product) {
            return res.status(404).json({ success: false, message: '商品未找到' });
        }
        await product.destroy();
        res.json({ success: true, message: '商品删除成功' });
    } catch (error) {
        console.error('删除商品失败:', error);
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

// 切换收藏状态
router.patch('/:id/favorite', authenticateUser, async (req, res) => {
    try {
        const product = await Product.findOne({ where: { id: req.params.id, userId: req.userId } });
        if (!product) return res.status(404).json({ success: false, message: '商品未找到' });

        await product.update({ isFavorite: !product.isFavorite });

        res.json({
            success: true,
            message: `商品已${product.isFavorite ? '添加到' : '从'}收藏夹中移除`,
            data: { isFavorite: product.isFavorite }
        });
    } catch (error) {
        console.error('更新收藏状态失败:', error);
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

// 更新商品
router.put('/:id', authenticateUser, upload.single('image'), async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);
        if (!product) return res.status(404).json({ success: false, message: '商品未找到' });

        const { name, price, quantity, description, isFavorite } = req.body;

        const total = price !== undefined ? parseFloat(price) * (quantity !== undefined ? parseInt(quantity) : product.quantity) : product.price * (quantity !== undefined ? parseInt(quantity) : product.quantity);

        let imageUrl = req.file ? req.file.path : product.imageUrl; // Cloudinary URL

        await product.update({
            name: name || product.name,
            price: price !== undefined ? parseFloat(price) : product.price,
            quantity: quantity !== undefined ? parseInt(quantity) : product.quantity,
            total,
            description: description || product.description,
            imageUrl,
            isFavorite: isFavorite !== undefined ? (isFavorite === 'true' || isFavorite === true) : product.isFavorite
        });

        res.json({ success: true, message: '商品更新成功', data: product });
    } catch (error) {
        console.error('更新商品失败:', error);
        res.status(500).json({ success: false, message: '服务器错误: ' + error.message });
    }
});

// 获取商品库存
router.get('/:id/stock', async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id, { attributes: ['id', 'quantity'] });
        if (!product) return res.status(404).json({ success: false, message: '商品未找到' });

        res.json({ success: true, data: { productId: product.id, quantity: product.quantity } });
    } catch (error) {
        console.error('获取商品库存失败:', error);
        res.status(500).json({ success: false, message: '服务器错误' });
    }
});

module.exports = router;
