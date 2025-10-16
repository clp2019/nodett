// middleware/upload.js
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('cloudinary').v2;

// 配置 Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// 创建 Cloudinary 存储引擎
const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'products',        // 上传到 Cloudinary 的文件夹
        format: async (req, file) => 'png', // 可以根据需要自动转换格式
        public_id: (req, file) => uuidv4()  // 使用 UUID 生成唯一文件名
    }
});

// 创建 Multer 上传中间件
const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 最大 5MB
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('只允许上传图片文件'));
        }
    }
});

module.exports = upload;
