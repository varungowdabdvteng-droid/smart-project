const Expense = require('../models/expenseModel');
const { createNotification } = require('./notificationController');

// @desc    Get all transactions
// @route   GET /api/expenses
// @access  Private
const getTransactions = async (req, res, next) => {
    try {
        const { type, month, year, search } = req.query;
        const transactions = await Expense.getTransactions(req.user.id, { type, month, year, search });
        res.status(200).json(transactions);
    } catch (error) {
        next(error);
    }
};

// @desc    Add new transaction
// @route   POST /api/expenses
// @access  Private
const addTransaction = async (req, res, next) => {
    try {
        const { category_id, amount, type, transaction_date, description } = req.body;

        if (!amount || !type || !transaction_date) {
            res.status(400);
            throw new Error('Please provide amount, type, and date');
        }

        const transactionId = await Expense.createTransaction({
            user_id: req.user.id,
            category_id,
            amount,
            type,
            transaction_date,
            description
        });

        const newTransaction = await Expense.getById(transactionId, req.user.id);

        await createNotification(req.user.id, `New ${type.toLowerCase()} added: $${amount}`, 'expense', req.app.get('io'));

        res.status(201).json(newTransaction);
    } catch (error) {
        next(error);
    }
};

// @desc    Delete transaction
// @route   DELETE /api/expenses/:id
// @access  Private
const deleteTransaction = async (req, res, next) => {
    try {
        const transactionId = req.params.id;
        const deleted = await Expense.deleteTransaction(transactionId, req.user.id);
        
        if (deleted) {
            res.status(200).json({ id: transactionId, message: 'Transaction removed' });
        } else {
            res.status(404);
            throw new Error('Transaction not found');
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Get categories
// @route   GET /api/expenses/categories
// @access  Private
const getCategories = async (req, res, next) => {
    try {
        const categories = await Expense.getCategories(req.user.id);
        res.status(200).json(categories);
    } catch (error) {
        next(error);
    }
};

// @desc    Add category
// @route   POST /api/expenses/categories
// @access  Private
const addCategory = async (req, res, next) => {
    try {
        const { name, type } = req.body;
        const categoryId = await Expense.createCategory({ name, type, user_id: req.user.id });
        res.status(201).json({ id: categoryId, name, type });
    } catch (error) {
        next(error);
    }
};

// @desc    Get monthly analytics
// @route   GET /api/expenses/analytics
// @access  Private
const getAnalytics = async (req, res, next) => {
    try {
        const year = req.query.year || new Date().getFullYear();
        const summary = await Expense.getMonthlySummary(req.user.id, year);
        res.status(200).json(summary);
    } catch (error) {
        next(error);
    }
};

// @desc    Delete category
// @route   DELETE /api/expenses/categories/:id
// @access  Private
const deleteCategory = async (req, res, next) => {
    try {
        const deleted = await Expense.deleteCategory(req.params.id, req.user.id);
        if (deleted) {
            res.status(200).json({ message: 'Category removed' });
        } else {
            res.status(404);
            throw new Error('Category not found or is a default category');
        }
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getTransactions,
    addTransaction,
    deleteTransaction,
    getCategories,
    addCategory,
    deleteCategory,
    getAnalytics
};
