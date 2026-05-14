const db = require('./config/db');
require('dotenv').config();

const checkHealth = async () => {
    console.log('🔍 Starting System Health Check...\n');

    try {
        // 1. Check DB Connection
        await db.query('SELECT 1');
        console.log('✅ Database Connection: SUCCESS');

        // 2. Check Tables
        const tables = [
            'users', 
            'categories', 
            'tasks', 
            'habits', 
            'habit_logs', 
            'goals', 
            'milestones', 
            'transactions', 
            'notes', 
            'notifications'
        ];

        console.log('\nChecking Tables:');
        for (const table of tables) {
            try {
                await db.query(`SELECT 1 FROM ${table} LIMIT 1`);
                console.log(`  - ${table.padEnd(15)}: ✅ EXISTS`);
            } catch (err) {
                console.log(`  - ${table.padEnd(15)}: ❌ MISSING (${err.message})`);
            }
        }

        // 3. Check Default Categories
        const [categories] = await db.query('SELECT COUNT(*) as count FROM categories WHERE user_id IS NULL');
        console.log(`\n📊 Default Categories: ${categories[0].count} items found`);

        // 4. Check Uploads Directory
        const fs = require('fs');
        const path = require('path');
        const uploadsPath = path.join(__dirname, 'uploads');
        if (fs.existsSync(uploadsPath)) {
            console.log('✅ Uploads Directory : EXISTS');
        } else {
            console.log('❌ Uploads Directory : MISSING (Creating it now...)');
            fs.mkdirSync(uploadsPath);
            console.log('✅ Uploads Directory : CREATED');
        }

        console.log('\n✨ Health Check Finished. System is ready!');
        process.exit(0);
    } catch (error) {
        console.error('\n🛑 Health Check FAILED:');
        console.error(error.message);
        process.exit(1);
    }
};

checkHealth();
