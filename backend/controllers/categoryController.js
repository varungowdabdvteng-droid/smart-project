const db = require('../config/db');

// @desc    Get user categories + default categories
// @route   GET /api/expenses/categories
// @access  Private
const getCategories = async (req, res, next) => {
    try {
        const [rows] = await db.execute(
            'SELECT * FROM categories WHERE user_id IS NULL OR user_id = ? ORDER BY name ASC',
            [req.user.id]
        );
        res.status(200).json(rows);
    } catch (error) {
        next(error);
    }
};

// @desc    Create a new category
// @route   POST /api/expenses/categories
// @access  Private
const createCategory = async (req, res, next) => {
    try {
        const { name, type } = req.body;
        const [result] = await db.execute(
            'INSERT INTO categories (name, type, user_id) VALUES (?, ?, ?)',
            [name, type.toLowerCase(), req.user.id]
        );
        
        const [newCategory] = await db.execute('SELECT * FROM categories WHERE id = ?', [result.insertId]);
        res.status(201).json(newCategory[0]);
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a category
// @route   DELETE /api/expenses/categories/:id
// @access  Private
const deleteCategory = async (req, res, next) => {
    try {
        // Prevent deleting default categories
        const [rows] = await db.execute('SELECT * FROM categories WHERE id = ?', [req.params.id]);
        if (rows.length === 0) {
            res.status(404);
            throw new Error('Category not found');
        }
        
        if (rows[0].user_id === null) {
            res.status(403);
            throw new Error('Cannot delete default categories');
        }

        await db.execute('DELETE FROM categories WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
        res.status(200).json({ message: 'Category removed' });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getCategories,
    createCategory,
    deleteCategory
};
