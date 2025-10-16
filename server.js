// server.js
const express = require('express');
require('dotenv').config();
const { testConnection } = require('./config/database');
const { syncModels } = require('./models');
const authRoutes = require('./routes/auth');
const cors = require('cors');
const PORT = process.env.PORT || 3000;

const app = express();
const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');
const orderRoutes = require('./routes/orders');

app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173'],
  credentials: true
}));

// app.use((req, res, next) => {
//   res.setHeader('ngrok-skip-browser-warning', 'true');
//   next();
// });

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Unified API prefix
const apiRouter = express.Router();
apiRouter.use('/auth', authRoutes);
apiRouter.use('/products', productRoutes);
apiRouter.use('/cart', cartRoutes);
apiRouter.use('/orders', orderRoutes);

// Mount all API routes under /api prefix
app.use('/api', apiRouter);

// Health check route (keep at root level)
app.get('/health', (req, res) => {
  res.json({ 
    success: true, 
    message: '服务正在运行!',
    timestamp: new Date().toISOString()
  });
});

// Static file service
app.use('/uploads', express.static('uploads'));

// 404 error handling should come after all normal routes
app.use((req, res) => {
  console.log(`404 Not Found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({
    success: false,
    message: '404 未找到!'
  });
});

// 500 error handling should be last
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: '500服务器出错了!'
  });
});

const initializeApp = async () => {
  await testConnection();
  await syncModels();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

initializeApp().catch(error => {
  console.error('Failed to start app:', error);
  process.exit(1);
});