const express = require('express');
const router = express.Router();
const { 
    getTransactions, 
    addTransaction, 
    deleteTransaction,
    getCategories,
    addCategory,
    deleteCategory,
    getAnalytics
} = require('../controllers/expenseController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, getTransactions)
    .post(protect, addTransaction);

router.route('/:id')
    .delete(protect, deleteTransaction);

router.get('/categories', protect, getCategories);
router.post('/categories', protect, addCategory);
router.delete('/categories/:id', protect, deleteCategory);
router.get('/analytics', protect, getAnalytics);

module.exports = router;
