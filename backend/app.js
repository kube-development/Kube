const express = require('express');
const cors = require('cors');

const { Role } = require('./constants/enums');
const { NotFoundError } = require('./errors/AppError');
const VerifyJwtMiddleware = require('./middlewares/verifyJwt');
const AuthorizeRoleMiddleware = require('./middlewares/authorizeRole');
const errorHandler = require('./middlewares/errorHandler');

const UserRepository = require('./repositories/userRepository');
const CategoryRepository = require('./repositories/categoryRepository');
const ProductRepository = require('./repositories/productRepository');
const InventoryRepository = require('./repositories/inventoryRepository');

const AuthService = require('./services/authService');
const CategoryService = require('./services/categoryService');
const ProductService = require('./services/productService');
const InboundService = require('./services/inboundService');
const OutboundService = require('./services/outboundService');
const InventoryService = require('./services/inventoryService');

const AuthController = require('./controllers/authController');
const CategoryController = require('./controllers/categoryController');
const ProductController = require('./controllers/productController');
const InboundController = require('./controllers/inboundController');
const OutboundController = require('./controllers/outboundController');
const InventoryController = require('./controllers/inventoryController');

const createAuthRoutes = require('./routes/authRoutes');
const createCategoryRoutes = require('./routes/categoryRoutes');
const createProductRoutes = require('./routes/productRoutes');
const createInboundRoutes = require('./routes/inboundRoutes');
const createOutboundRoutes = require('./routes/outboundRoutes');
const createInventoryRoutes = require('./routes/inventoryRoutes');

/**
 * Builds an Express security middleware chain using Chain of Responsibility.
 * @param {() => string} getSecret
 * @param {string[]|null} [allowedRoles=null]
 * @returns {import('express').RequestHandler}
 */
function createAuthChain(getSecret, allowedRoles = null) {
  const verifyJwt = new VerifyJwtMiddleware(getSecret);
  if (allowedRoles && allowedRoles.length > 0) {
    const authorizeRole = new AuthorizeRoleMiddleware(allowedRoles);
    verifyJwt.setNext(authorizeRole);
  }
  return verifyJwt.asExpressMiddleware();
}

/**
 * Composition root wiring repositories -> services -> controllers -> routes
 * under strict Closed Layered Architecture.
 * @param {{ db: import('./db/database').DatabaseConnection, getJwtSecret?: () => string, jwtExpiresIn?: string, corsOrigin?: string }} options
 * @returns {import('express').Express}
 */
function createApp({
  db,
  getJwtSecret = () => {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET environment variable must be configured.');
    }
    return secret;
  },
  jwtExpiresIn = process.env.JWT_EXPIRES_IN || '24h',
  corsOrigin = process.env.CORS_ORIGIN || '*'
}) {
  const app = express();

  app.use(cors({ origin: corsOrigin }));
  app.use(express.json());

  // Persistence Layer
  const userRepo = new UserRepository(db);
  const categoryRepo = new CategoryRepository(db);
  const productRepo = new ProductRepository(db);
  const inventoryRepo = new InventoryRepository(db);

  // Business / Service Layer
  const authService = new AuthService(userRepo, getJwtSecret, jwtExpiresIn);
  const categoryService = new CategoryService(categoryRepo);
  const productService = new ProductService(productRepo, categoryRepo);
  const inboundService = new InboundService(inventoryRepo, productRepo);
  const outboundService = new OutboundService(inventoryRepo);
  const inventoryService = new InventoryService(inventoryRepo);

  // Controller Layer
  const authController = new AuthController(authService);
  const categoryController = new CategoryController(categoryService);
  const productController = new ProductController(productService);
  const inboundController = new InboundController(inboundService);
  const outboundController = new OutboundController(outboundService);
  const inventoryController = new InventoryController(inventoryService);

  // Middleware Chains (Chain of Responsibility)
  const authGuard = createAuthChain(getJwtSecret);
  const adminGuard = createAuthChain(getJwtSecret, [Role.ADMIN]);

  // Health Checks
  const healthPayload = {
    status: 'ok',
    message: 'سرور سامانه مدیریت انبار کیوب (Kube) با موفقیت در حال اجراست.'
  };
  app.get('/', (_req, res) => res.status(200).json(healthPayload));
  app.get('/api/health', (_req, res) => res.status(200).json(healthPayload));

  // API Routers
  app.use('/api/auth', createAuthRoutes(authController, authGuard));
  app.use('/api/categories', createCategoryRoutes(categoryController, authGuard, adminGuard));
  app.use('/api/products', createProductRoutes(productController, authGuard, adminGuard));
  app.use('/api/inbound', createInboundRoutes(inboundController, authGuard));
  app.use('/api/outbound', createOutboundRoutes(outboundController, authGuard));
  app.use('/api', createInventoryRoutes(inventoryController, authGuard));

  // Fallback 404 & Centralized Error Handler
  app.use((_req, _res, next) => next(new NotFoundError('مسیر درخواستی یافت نشد.')));
  app.use(errorHandler);

  return app;
}

module.exports = { createApp, createAuthChain };
