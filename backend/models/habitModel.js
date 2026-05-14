const db = require('../config/db');

const Habit = {
    getAll: async (userId, search = '') => {
        let query = 'SELECT * FROM habits WHERE user_id = ?';
        const params = [userId];

        if (search) {
            query += ' AND name LIKE ?';
            params.push(`%${search}%`);
        }

        const [rows] = await db.execute(query, params);
        return rows;
    },

    getById: async (id, userId) => {
        const [rows] = await db.execute('SELECT * FROM habits WHERE id = ? AND user_id = ?', [id, userId]);
        return rows[0];
    },

    create: async (habitData) => {
        const { user_id, name, frequency, goal_days } = habitData;
        const [result] = await db.execute(
            'INSERT INTO habits (user_id, name, frequency, goal_days) VALUES (?, ?, ?, ?)',
            [user_id, name, frequency, goal_days]
        );
        return result.insertId;
    },

    delete: async (id, userId) => {
        const [result] = await db.execute('DELETE FROM habits WHERE id = ? AND user_id = ?', [id, userId]);
        return result.affectedRows > 0;
    },

    // Logs related
    getLogs: async (habitId) => {
        const [rows] = await db.execute('SELECT * FROM habit_logs WHERE habit_id = ? ORDER BY log_date DESC', [habitId]);
        return rows;
    },

    logHabit: async (habitId, date) => {
        const [result] = await db.execute(
            'INSERT IGNORE INTO habit_logs (habit_id, log_date) VALUES (?, ?)',
            [habitId, date]
        );
        return result.affectedRows > 0;
    },

    unlogHabit: async (habitId, date) => {
        const [result] = await db.execute(
            'DELETE FROM habit_logs WHERE habit_id = ? AND log_date = ?',
            [habitId, date]
        );
        return result.affectedRows > 0;
    },

    getStreaks: async (userId, today = new Date().toISOString().split('T')[0]) => {
        // Fetch all habits and their logs for the user
        const habits = await Habit.getAll(userId);
        const results = await Promise.all(habits.map(async (habit) => {
            const logs = await Habit.getLogs(habit.id);
            const streak = calculateStreak(logs, habit.frequency, today);
            return {
                id: habit.id,
                name: habit.name,
                streak,
                total_completions: logs.length
            };
        }));
        return results;
    }
};

// Helper function for backend streak calculation
const calculateStreak = (logs, frequency, todayStr) => {
    if (!logs || logs.length === 0) return 0;
    
    // Logs are already sorted DESC in getLogs
    const uniqueDates = [...new Set(logs.map(l => {
        const d = new Date(l.log_date);
        return d.toISOString().split('T')[0];
    }))];

    let streak = 0;
    const checkDate = new Date(todayStr);
    // todayStr is already what we need
    
    // If daily, check yesterday too. If weekly, check last 7 days.
    const yesterday = new Date(todayStr);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    if (!uniqueDates.includes(todayStr) && !uniqueDates.includes(yesterdayStr)) {
        return 0;
    }

    let currentCheck = uniqueDates.includes(todayStr) ? checkDate : yesterday;

    while (true) {
        const dateStr = currentCheck.toISOString().split('T')[0];
        if (uniqueDates.includes(dateStr)) {
            streak++;
            currentCheck.setDate(currentCheck.getDate() - 1);
        } else {
            break;
        }
    }
    
    return streak;
};

module.exports = Habit;
