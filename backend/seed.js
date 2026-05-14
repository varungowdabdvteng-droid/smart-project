const db = require('./config/db');
const bcrypt = require('bcryptjs');

const seed = async () => {
    try {
        console.log('🌱 Starting database seeding...');

        // 1. Create a demo user
        const hashedPassword = await bcrypt.hash('password123', 10);
        const [userResult] = await db.query(
            'INSERT INTO users (username, email, password) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)',
            ['demo_user', 'demo@example.com', hashedPassword]
        );
        const userId = userResult.insertId;
        console.log(`✅ Demo user created (ID: ${userId})`);

        // 2. Fetch categories
        const [categories] = await db.query('SELECT id, name, type FROM categories');
        const getCatId = (name) => categories.find(c => c.name === name)?.id;

        // 3. Seed Tasks
        await db.query('DELETE FROM tasks WHERE user_id = ?', [userId]);
        const taskDates = {
            overdue: new Date(Date.now() - 86400000 * 2), // 2 days ago
            today: new Date(),
            tomorrow: new Date(Date.now() + 86400000)
        };
        const tasks = [
            ['Complete Project Documentation', 'Finalize the README and technical docs', 'High', 'Pending', taskDates.today],
            ['Review Database Schema', 'Optimize indexes for large datasets', 'Medium', 'Completed', taskDates.overdue],
            ['Fix Navigation Bug', 'Mobile menu is not closing correctly', 'High', 'Pending', taskDates.overdue],
            ['Prepare Presentation', 'Slides for the final demo', 'Medium', 'Pending', taskDates.tomorrow]
        ];
        for (const t of tasks) {
            await db.query('INSERT INTO tasks (user_id, title, description, priority, status, due_date) VALUES (?, ?, ?, ?, ?, ?)', [userId, ...t]);
        }
        console.log('✅ Tasks seeded');

        // 4. Seed Habits
        await db.query('DELETE FROM habits WHERE user_id = ?', [userId]);
        const habits = [
            ['Morning Meditation', 'Daily', 30],
            ['Read 20 Pages', 'Daily', 60],
            ['Weekly Planning', 'Weekly', 52]
        ];
        for (const h of habits) {
            const [hRes] = await db.query('INSERT INTO habits (user_id, name, frequency, goal_days) VALUES (?, ?, ?, ?)', [userId, ...h]);
            // Add some logs for the last 5 days
            for (let i = 0; i < 5; i++) {
                const date = new Date();
                date.setDate(date.getDate() - i);
                await db.query('INSERT IGNORE INTO habit_logs (habit_id, log_date) VALUES (?, ?)', [hRes.insertId, date]);
            }
        }
        console.log('✅ Habits and logs seeded');

        // 5. Seed Goals
        await db.query('DELETE FROM goals WHERE user_id = ?', [userId]);
        const goals = [
            ['Become a Senior Developer', 'Master full-stack engineering and architecture', '2026-12-31'],
            ['Save for a New Car', 'Target: $20,000', '2025-06-30']
        ];
        for (const g of goals) {
            const [gRes] = await db.query('INSERT INTO goals (user_id, title, description, target_date) VALUES (?, ?, ?, ?)', [userId, ...g]);
            // Add milestones
            const milestones = ['Learn System Design', 'Master React internals', 'Contribute to Open Source'];
            for (const m of milestones) {
                await db.query('INSERT INTO milestones (goal_id, title) VALUES (?, ?)', [gRes.insertId, m]);
            }
        }
        console.log('✅ Goals and milestones seeded');

        // 6. Seed Expenses
        await db.query('DELETE FROM transactions WHERE user_id = ?', [userId]);
        
        const last6Months = Array.from({ length: 6 }, (_, i) => {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            return d;
        });

        const transactions = [
            [getCatId('Salary'), 5000, 'Income', last6Months[0], 'Monthly Paycheck'],
            [getCatId('Salary'), 5000, 'Income', last6Months[1], 'Monthly Paycheck'],
            [getCatId('Salary'), 5000, 'Income', last6Months[2], 'Monthly Paycheck'],
            [getCatId('Rent'), 1200, 'Expense', last6Months[0], 'Apartment Rent'],
            [getCatId('Rent'), 1200, 'Expense', last6Months[1], 'Apartment Rent'],
            [getCatId('Groceries'), 450, 'Expense', last6Months[0], 'Weekly Shop Total'],
            [getCatId('Groceries'), 400, 'Expense', last6Months[1], 'Weekly Shop Total'],
            [getCatId('Entertainment'), 160, 'Expense', last6Months[0], 'Streaming + Movies'],
            [getCatId('Entertainment'), 120, 'Expense', last6Months[1], 'Dining out'],
            [getCatId('Freelance'), 1200, 'Income', last6Months[1], 'Client Website Project'],
            [getCatId('Freelance'), 800, 'Income', last6Months[2], 'Consulting']
        ];
        for (const tr of transactions) {
            if (tr[0]) await db.query('INSERT INTO transactions (category_id, amount, type, transaction_date, description, user_id) VALUES (?, ?, ?, ?, ?, ?)', [...tr, userId]);
        }
        console.log('✅ Transactions seeded');

        // 7. Seed Notes
        await db.query('DELETE FROM notes WHERE user_id = ?', [userId]);
        const notes = [
            ['Project Ideas', '1. AI Budget Planner\n2. Real-time Habit Social Network\n3. Mindfulness Tracker'],
            ['Meeting Notes', 'Discussed the database migration strategy. Decision: use migration scripts for production.'],
            ['Book Summary: Atomic Habits', 'Make it obvious. Make it attractive. Make it easy. Make it satisfying.']
        ];
        for (const n of notes) {
            await db.query('INSERT INTO notes (user_id, title, content) VALUES (?, ?, ?)', [userId, ...n]);
        }
        console.log('✅ Notes seeded');

        console.log('\n✨ Database seeding completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }
};

seed();
