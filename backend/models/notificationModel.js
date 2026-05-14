const db = require('../config/db');

const Notification = {
    getAll: async (userId) => {
        const [rows] = await db.execute(
            'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50',
            [userId]
        );
        return rows;
    },

    create: async (notificationData) => {
        const { user_id, message, type } = notificationData;
        const [result] = await db.execute(
            'INSERT INTO notifications (user_id, message, type) VALUES (?, ?, ?)',
            [user_id, message, type]
        );
        return result.insertId;
    },

    markAsRead: async (id, userId) => {
        const [result] = await db.execute(
            'UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?',
            [id, userId]
        );
        return result.affectedRows > 0;
    },

    markAllAsRead: async (userId) => {
        const [result] = await db.execute(
            'UPDATE notifications SET is_read = TRUE WHERE user_id = ?',
            [userId]
        );
        return result.affectedRows > 0;
    },

    delete: async (id, userId) => {
        const [result] = await db.execute('DELETE FROM notifications WHERE id = ? AND user_id = ?', [id, userId]);
        return result.affectedRows > 0;
    }
};

module.exports = Notification;
