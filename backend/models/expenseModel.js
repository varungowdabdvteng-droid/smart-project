const db = require('../config/db');

const Expense = {
    // Categories
    getCategories: async (userId) => {
        const [rows] = await db.execute('SELECT * FROM categories WHERE user_id = ? OR user_id IS NULL', [userId]);
        return rows;
    },

    createCategory: async (categoryData) => {
        const { name, type, user_id } = categoryData;
        const [result] = await db.execute(
            'INSERT INTO categories (name, type, user_id) VALUES (?, ?, ?)',
            [name, type.toLowerCase(), user_id]
        );
        return result.insertId;
    },

    deleteCategory: async (id, userId) => {
        const [result] = await db.execute(
            'DELETE FROM categories WHERE id = ? AND user_id = ?',
            [id, userId]
        );
        return result.affectedRows > 0;
    },

    // Transactions
    getTransactions: async (userId, filters = {}) => {
        let query = `
            SELECT t.*, c.name as category_name 
            FROM transactions t 
            LEFT JOIN categories c ON t.category_id = c.id 
            WHERE t.user_id = ?
        `;
        const params = [userId];

        if (filters.type) {
            query += ' AND t.type = ?';
            params.push(filters.type);
        }
        if (filters.month) {
            query += ' AND MONTH(t.transaction_date) = ?';
            params.push(filters.month);
        }
        if (filters.year) {
            query += ' AND YEAR(t.transaction_date) = ?';
            params.push(filters.year);
        }
        if (filters.search) {
            query += ' AND (t.description LIKE ? OR c.name LIKE ?)';
            params.push(`%${filters.search}%`, `%${filters.search}%`);
        }

        query += ' ORDER BY t.transaction_date DESC';
        
        const [rows] = await db.execute(query, params);
        return rows;
    },

    getById: async (id, userId) => {
        const [rows] = await db.execute('SELECT * FROM transactions WHERE id = ? AND user_id = ?', [id, userId]);
        return rows[0];
    },

    createTransaction: async (transactionData) => {
        const { user_id, category_id, amount, type, transaction_date, description } = transactionData;
        const [result] = await db.execute(
            'INSERT INTO transactions (user_id, category_id, amount, type, transaction_date, description) VALUES (?, ?, ?, ?, ?, ?)',
            [user_id, category_id, amount, type, transaction_date, description]
        );
        return result.insertId;
    },

    deleteTransaction: async (id, userId) => {
        const [result] = await db.execute('DELETE FROM transactions WHERE id = ? AND user_id = ?', [id, userId]);
        return result.affectedRows > 0;
    },

    // Analytics
    getMonthlySummary: async (userId, year) => {
        const [rows] = await db.execute(`
            SELECT 
                MONTH(transaction_date) as month, 
                SUM(CASE WHEN type = 'Income' THEN amount ELSE 0 END) as income,
                SUM(CASE WHEN type = 'Expense' THEN amount ELSE 0 END) as expense
            FROM transactions 
            WHERE user_id = ? AND YEAR(transaction_date) = ?
            GROUP BY MONTH(transaction_date)
        `, [userId, year]);
        return rows;
    }
};

module.exports = Expense;
