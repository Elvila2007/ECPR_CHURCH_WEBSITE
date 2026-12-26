const express = require('express');
const { getUsers, getUser, updateUser, deleteUser } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { mongoIdParam, handleValidation } = require('../utils/validators');

const router = express.Router();
router.use(protect, authorize('superadmin', 'admin'));
router.get('/', getUsers);
router.get('/:id', mongoIdParam(), handleValidation, getUser);
router.put('/:id', mongoIdParam(), handleValidation, updateUser);
router.delete('/:id', authorize('superadmin'), mongoIdParam(), handleValidation, deleteUser);
module.exports = router;
