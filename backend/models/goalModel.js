const db = require('../config/db');

const Goal = {
    getAll: async (userId, filters = {}) => {
        let query = 'SELECT * FROM goals WHERE user_id = ?';
        const params = [userId];

        if (filters.search) {
            query += ' AND (title LIKE ? OR description LIKE ?)';
            params.push(`%${filters.search}%`, `%${filters.search}%`);
        }

        query += ' ORDER BY target_date ASC';
        const [rows] = await db.execute(query, params);
        return rows;
    },

    getById: async (id, userId) => {
        const [rows] = await db.execute('SELECT * FROM goals WHERE id = ? AND user_id = ?', [id, userId]);
        return rows[0];
    },

    create: async (goalData) => {
        const { user_id, title, description, target_date } = goalData;
        const [result] = await db.execute(
            'INSERT INTO goals (user_id, title, description, target_date) VALUES (?, ?, ?, ?)',
            [user_id, title, description, target_date]
        );
        return result.insertId;
    },

    update: async (id, userId, goalData) => {
        const { title, description, target_date, status } = goalData;
        const [result] = await db.execute(
            'UPDATE goals SET title = ?, description = ?, target_date = ?, status = ? WHERE id = ? AND user_id = ?',
            [title, description, target_date, status, id, userId]
        );
        return result.affectedRows > 0;
    },

    delete: async (id, userId) => {
        const [result] = await db.execute('DELETE FROM goals WHERE id = ? AND user_id = ?', [id, userId]);
        return result.affectedRows > 0;
    },

    // Milestones
    getMilestones: async (goalId) => {
        const [rows] = await db.execute('SELECT * FROM milestones WHERE goal_id = ?', [goalId]);
        return rows;
    },

    addMilestone: async (goalId, title) => {
        const [result] = await db.execute(
            'INSERT INTO milestones (goal_id, title) VALUES (?, ?)',
            [goalId, title]
        );
        return result.insertId;
    },

    updateMilestone: async (id, status) => {
        const [result] = await db.execute(
            'UPDATE milestones SET status = ? WHERE id = ?',
            [status, id]
        );
        return result.affectedRows > 0;
    },

    deleteMilestone: async (id) => {
        const [result] = await db.execute('DELETE FROM milestones WHERE id = ?', [id]);
        return result.affectedRows > 0;
    }
};

module.exports = Goal;
