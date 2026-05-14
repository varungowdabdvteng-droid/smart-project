const db = require('../config/db');

// @desc    Get user notifications
// @route   GET /api/notifications
// @access  Private
const getNotifications = async (req, res, next) => {
    try {
        const [rows] = await db.execute(
            'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20',
            [req.user.id]
        );
        res.status(200).json(rows);
    } catch (error) {
        next(error);
    }
};

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id
// @access  Private
const markAsRead = async (req, res, next) => {
    try {
        await db.execute(
            'UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?',
            [req.params.id, req.user.id]
        );
        res.status(200).json({ message: 'Notification marked as read' });
    } catch (error) {
        next(error);
    }
};

// Helper function to create notification
const createNotification = async (userId, message, type, io = null) => {
    try {
        const [result] = await db.execute(
            'INSERT INTO notifications (user_id, message, type) VALUES (?, ?, ?)',
            [userId, message, type]
        );

        if (io) {
            io.to(`user_${userId}`).emit('notification', {
                id: result.insertId,
                user_id: userId,
                message,
                type,
                is_read: 0,
                created_at: new Date()
            });
        }
    } catch (error) {
        console.error('Failed to create notification', error);
    }
};

module.exports = {
    getNotifications,
    markAsRead,
    createNotification
};
