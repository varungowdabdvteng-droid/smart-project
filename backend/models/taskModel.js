const db = require('../config/db');

const Task = {
    getAll: async (userId, filters = {}) => {
        let query = 'SELECT * FROM tasks WHERE user_id = ?';
        const params = [userId];

        if (filters.status) {
            query += ' AND status = ?';
            params.push(filters.status);
        }
        if (filters.priority) {
            query += ' AND priority = ?';
            params.push(filters.priority);
        }
        if (filters.search) {
            query += ' AND (title LIKE ? OR description LIKE ?)';
            params.push(`%${filters.search}%`, `%${filters.search}%`);
        }

        query += ' ORDER BY due_date ASC';
        
        const [rows] = await db.execute(query, params);
        return rows;
    },

    getById: async (id, userId) => {
        const [rows] = await db.execute('SELECT * FROM tasks WHERE id = ? AND user_id = ?', [id, userId]);
        return rows[0];
    },

    create: async (taskData) => {
        const { user_id, title, description, priority, due_date } = taskData;
        const [result] = await db.execute(
            'INSERT INTO tasks (user_id, title, description, priority, due_date) VALUES (?, ?, ?, ?, ?)',
            [user_id, title, description, priority, due_date]
        );
        return result.insertId;
    },

    update: async (id, userId, taskData) => {
        const { title, description, priority, due_date, status } = taskData;
        const [result] = await db.execute(
            'UPDATE tasks SET title = ?, description = ?, priority = ?, due_date = ?, status = ? WHERE id = ? AND user_id = ?',
            [title, description, priority, due_date, status, id, userId]
        );
        return result.affectedRows > 0;
    },

    delete: async (id, userId) => {
        const [result] = await db.execute('DELETE FROM tasks WHERE id = ? AND user_id = ?', [id, userId]);
        return result.affectedRows > 0;
    }
};

module.exports = Task;
