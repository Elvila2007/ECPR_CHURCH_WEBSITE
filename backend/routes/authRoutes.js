const express = require('express');
const { body } = require('express-validator');
const { login, logout, me, register, forgotPassword, resetPassword } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { handleValidation, isEmail, passwordStrong, fullName } = require('../utils/validators');

const router = express.Router();

router.post('/login', [isEmail, body('password').notEmpty().withMessage('Password is required'), handleValidation], login);
router.post('/logout', protect, logout);
router.get('/me', protect, me);
router.post('/register', protect, authorize('superadmin', 'admin'), [fullName, isEmail, passwordStrong, body('role').optional().isIn(['admin','editor']), handleValidation], register);
router.post('/forgot-password', [isEmail, handleValidation], forgotPassword);
router.post('/reset-password', [body('token').notEmpty().withMessage('Token is required'), passwordStrong, handleValidation], resetPassword);

module.exports = router;
