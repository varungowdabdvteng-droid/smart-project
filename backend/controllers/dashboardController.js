const db = require('../config/db');

// @desc    Get dashboard summary statistics
// @route   GET /api/dashboard/summary
// @access  Private
const getSummary = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { localDate, localDateTime } = req.query; // Expecting YYYY-MM-DD and YYYY-MM-DD HH:mm:ss
        const today = localDate || new Date().toISOString().split('T')[0];
        const now = localDateTime || new Date().toISOString().replace('T', ' ').split('.')[0];

        // 1. Task counts
        const [taskCounts] = await db.execute(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) as completed,
                SUM(CASE WHEN status = 'Pending' AND due_date < ? THEN 1 ELSE 0 END) as overdue
            FROM tasks WHERE user_id = ?
        `, [now, userId]);

        // 2. Habit counts and today's completions
        const Habit = require('../models/habitModel');
        const habitStatsRes = await Habit.getStreaks(userId, today);
        const activeHabits = habitStatsRes.length;
        const bestStreak = Math.max(0, ...habitStatsRes.map(h => h.streak));
        
        const [habitToday] = await db.execute(`
            SELECT COUNT(*) FROM habit_logs hl 
            JOIN habits h ON hl.habit_id = h.id 
            WHERE h.user_id = ? AND hl.log_date = ?
        `, [userId, today]);
        const completedToday = habitToday[0]['COUNT(*)'] || 0;

        // 3. Goal progress
        const [goalStats] = await db.execute(`
            SELECT 
                COUNT(DISTINCT g.id) as total,
                IFNULL(AVG(COALESCE(milestone_progress, 0)), 0) as avg_progress
            FROM goals g
            LEFT JOIN (
                SELECT 
                    goal_id,
                    (SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) / COUNT(*)) * 100 as milestone_progress
                FROM milestones
                GROUP BY goal_id
            ) m ON g.id = m.goal_id
            WHERE g.user_id = ?
        `, [userId]);

        // 4. Monthly Expenses vs Budget
        const [userBudget] = await db.execute('SELECT monthly_budget FROM users WHERE id = ?', [userId]);
        const budget = userBudget[0]?.monthly_budget || 2000;
        
        // 5. Notes count
        const [noteStats] = await db.execute('SELECT COUNT(*) as total FROM notes WHERE user_id = ?', [userId]);
        const totalNotes = noteStats[0].total || 0;

        const [expenseStats] = await db.execute(`
            SELECT SUM(amount) as total 
            FROM transactions 
            WHERE user_id = ? AND type = 'Expense' 
            AND MONTH(transaction_date) = MONTH(?) 
            AND YEAR(transaction_date) = YEAR(?)
        `, [userId, today, today]);

        const monthlyExpenses = expenseStats[0].total || 0;
        const budgetStatus = monthlyExpenses > budget ? 'Over budget' : 'Under budget';

        // 5. Activity Data (last 7 days)
        const [activityData] = await db.execute(`
            SELECT 
                DATE_FORMAT(due_date, '%a') as name,
                SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) as completed,
                COUNT(*) as planned
            FROM tasks
            WHERE user_id = ? AND due_date >= DATE_SUB(?, INTERVAL 7 DAY)
            GROUP BY name
            ORDER BY MIN(due_date) ASC
        `, [userId, today]);

        // 6. Expense Pie Data
        const [expensePieData] = await db.execute(`
            SELECT 
                c.name as name,
                SUM(t.amount) as value
            FROM transactions t
            JOIN categories c ON t.category_id = c.id
            WHERE t.user_id = ? AND t.type = 'Expense' 
            AND MONTH(t.transaction_date) = MONTH(?) 
            AND YEAR(t.transaction_date) = YEAR(?)
            GROUP BY c.id
        `, [userId, today, today]);

        // 7. Upcoming Tasks
        const [upcomingTasks] = await db.execute(`
            SELECT 
                title, 
                due_date as due, 
                priority,
                CASE 
                WHEN priority = 'High' THEN '#ef4444'
                WHEN priority = 'Medium' THEN '#f59e0b'
                ELSE '#10b981'
                END as color
            FROM tasks 
            WHERE user_id = ? AND status = 'Pending' AND due_date >= ?
            ORDER BY due_date ASC
            LIMIT 5
        `, [userId, today]);

        res.status(200).json({
            tasks: {
                total: taskCounts[0].total || 0,
                completed: taskCounts[0].completed || 0,
                overdue: taskCounts[0].overdue || 0
            },
            habits: {
                active: activeHabits,
                completed_today: completedToday,
                best_streak: bestStreak
            },
            goals: {
                total: goalStats[0].total || 0,
                progress: Math.round(goalStats[0].avg_progress || 0)
            },
            expenses: {
                monthly: monthlyExpenses,
                status: budgetStatus
            },
            notes: {
                total: totalNotes
            },
            activityData: activityData.length > 0 ? activityData : [],
            expensePieData: expensePieData.map((item, idx) => ({
                ...item,
                color: ['#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#3b82f6'][idx % 5]
            })),
            upcomingTasks: upcomingTasks.map(task => ({
                ...task,
                due: task.due,
                due_formatted: formatDueDate(task.due, today)
            }))
        });
    } catch (error) {
        next(error);
    }
};

const formatDueDate = (date, todayStr) => {
    const d = new Date(date);
    const now = todayStr ? new Date(todayStr) : new Date();
    const diff = d - now;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return 'Today';
    if (days === 1) return 'Tomorrow';
    if (days < 7) return `In ${days} days`;
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

module.exports = { getSummary };
