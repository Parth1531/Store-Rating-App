const { body, query } = require('express-validator');

const nameValidation = body('name')
  .trim()
  .isLength({ min: 20, max: 60 })
  .withMessage('Name must be between 20 and 60 characters');

const emailValidation = body('email')
  .trim()
  .isEmail()
  .withMessage('Please provide a valid email address')
  .normalizeEmail();

const addressValidation = body('address')
  .trim()
  .isLength({ max: 400 })
  .withMessage('Address must not exceed 400 characters')
  .notEmpty()
  .withMessage('Address is required');

const passwordValidation = body('password')
  .isLength({ min: 8, max: 16 })
  .withMessage('Password must be between 8 and 16 characters')
  .matches(/[A-Z]/)
  .withMessage('Password must contain at least one uppercase letter')
  .matches(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]/)
  .withMessage('Password must contain at least one special character');

const roleValidation = body('role')
  .optional()
  .isIn(['ADMIN', 'NORMAL_USER', 'STORE_OWNER'])
  .withMessage('Role must be ADMIN, NORMAL_USER, or STORE_OWNER');

const ratingValidation = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
];

const submitRatingValidation = [
  body('storeId').isInt().withMessage('Store ID is required'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
];

const listQueryValidation = [
  query('name').optional().trim(),
  query('email').optional().trim(),
  query('address').optional().trim(),
  query('role').optional().isIn(['ADMIN', 'NORMAL_USER', 'STORE_OWNER']),
  query('sortBy').optional().isIn(['name', 'email', 'address', 'role', 'rating', 'created_at']),
  query('sortOrder').optional().isIn(['asc', 'desc']),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
];

const signupValidation = [nameValidation, emailValidation, addressValidation, passwordValidation];

const loginValidation = [
  body('email').trim().isEmail().withMessage('Please provide a valid email address'),
  body('password').notEmpty().withMessage('Password is required'),
];

const createUserValidation = [
  nameValidation,
  emailValidation,
  addressValidation,
  passwordValidation,
  body('role').isIn(['ADMIN', 'NORMAL_USER', 'STORE_OWNER']).withMessage('Invalid role'),
];

const createStoreValidation = [
  body('name').trim().notEmpty().withMessage('Store name is required'),
  body('email').trim().isEmail().withMessage('Please provide a valid store email'),
  body('address').trim().isLength({ max: 400 }).notEmpty().withMessage('Address is required'),
  body('ownerId').optional().isInt().withMessage('Owner ID must be a valid integer'),
];

const updatePasswordValidation = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  passwordValidation,
];

module.exports = {
  signupValidation,
  loginValidation,
  createUserValidation,
  createStoreValidation,
  updatePasswordValidation,
  ratingValidation,
  submitRatingValidation,
  listQueryValidation,
};
