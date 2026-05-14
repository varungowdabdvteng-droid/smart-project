const db = require('../config/db');

const User = {
    findByEmail: async (email) => {
        const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
        return rows[0];
    },

    findByUsername: async (username) => {
        const [rows] = await db.execute('SELECT * FROM users WHERE username = ?', [username]);
        return rows[0];
    },

    findById: async (id) => {
        const [rows] = await db.execute('SELECT id, username, email, avatar, theme_preference, monthly_budget, created_at FROM users WHERE id = ?', [id]);
        return rows[0];
    },

    create: async (username, email, hashedPassword) => {
        const [result] = await db.execute(
            'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
            [username, email, hashedPassword]
        );
        return result.insertId;
    },

    updateProfile: async (id, profileData) => {
        const { username, email, theme_preference, monthly_budget, avatar } = profileData;
        const [result] = await db.execute(
            'UPDATE users SET username = ?, email = ?, theme_preference = ?, monthly_budget = ?, avatar = ? WHERE id = ?',
            [username, email, theme_preference, monthly_budget || 0, avatar, id]
        );
        return result.affectedRows > 0;
    },

    updatePassword: async (id, hashedPassword) => {
        const [result] = await db.execute(
            'UPDATE users SET password = ?, reset_token = NULL, reset_token_expiry = NULL WHERE id = ?',
            [hashedPassword, id]
        );
        return result.affectedRows > 0;
    },

    setResetToken: async (id, token, expiry) => {
        const [result] = await db.execute(
            'UPDATE users SET reset_token = ?, reset_token_expiry = ? WHERE id = ?',
            [token, expiry, id]
        );
        return result.affectedRows > 0;
    },

    findByResetToken: async (token) => {
        const [rows] = await db.execute(
            'SELECT * FROM users WHERE reset_token = ? AND reset_token_expiry > NOW()',
            [token]
        );
        return rows[0];
    }
};

module.exports = User;
