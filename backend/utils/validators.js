const { body, param, query, validationResult } = require('express-validator');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

const isEmail = body('email').isEmail().withMessage('Valid email is required').normalizeEmail();
const passwordStrong = body('password')
  .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
  .matches(/[A-Z]/).withMessage('Password must include an uppercase letter')
  .matches(/[a-z]/).withMessage('Password must include a lowercase letter')
  .matches(/[0-9]/).withMessage('Password must include a number');
const fullName = body('fullName')
  .trim()
  .notEmpty().withMessage('Full name is required')
  .isLength({ min: 2, max: 100 }).withMessage('Full name must be 2-100 characters')
  .matches(/^[A-Za-zÀ-ÖØ-öø-ÿ' -]+$/).withMessage('Full name can contain letters, spaces, apostrophes, and hyphens only');
const phoneOptional = body('phone')
  .optional({ checkFalsy: true })
  .matches(/^\+[1-9]\d{6,14}$/)
  .withMessage('Phone number must include country code (e.g. +250788123456)');

const mongoIdParam = (name = 'id') => param(name).isMongoId().withMessage('Invalid ID');

const paginationRules = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
];

module.exports = { handleValidation, isEmail, passwordStrong, fullName, phoneOptional, mongoIdParam, paginationRules, body, param, query };
