const db = require('../config/db');

const Note = {
    getAll: async (userId, search = '') => {
        let query = 'SELECT * FROM notes WHERE user_id = ?';
        const params = [userId];

        if (search) {
            query += ' AND (title LIKE ? OR content LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }

        query += ' ORDER BY updated_at DESC';
        const [rows] = await db.execute(query, params);
        return rows;
    },

    getById: async (id, userId) => {
        const [rows] = await db.execute('SELECT * FROM notes WHERE id = ? AND user_id = ?', [id, userId]);
        return rows[0];
    },

    create: async (noteData) => {
        const { user_id, title, content } = noteData;
        const [result] = await db.execute(
            'INSERT INTO notes (user_id, title, content) VALUES (?, ?, ?)',
            [user_id, title, content]
        );
        return result.insertId;
    },

    update: async (id, userId, noteData) => {
        const { title, content } = noteData;
        const [result] = await db.execute(
            'UPDATE notes SET title = ?, content = ? WHERE id = ? AND user_id = ?',
            [title, content, id, userId]
        );
        return result.affectedRows > 0;
    },

    delete: async (id, userId) => {
        const [result] = await db.execute('DELETE FROM notes WHERE id = ? AND user_id = ?', [id, userId]);
        return result.affectedRows > 0;
    }
};

module.exports = Note;
