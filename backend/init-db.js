const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const initDB = async () => {
    console.log('🚀 Starting Automated Database Initialization...\n');

    // Connection without database selected
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
    });

    try {
        // 1. Create Database
        const dbName = process.env.DB_NAME || 'smart_life_db';
        await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbName}`);
        console.log(`✅ Database "${dbName}" : CREATED/VERIFIED`);

        // 2. Select Database
        await connection.query(`USE ${dbName}`);

        // 3. Run Schema
        const schemaPath = path.join(__dirname, 'schema.sql');
        if (fs.existsSync(schemaPath)) {
            const schema = fs.readFileSync(schemaPath, 'utf8');
            
            // Split by semicolon but ignore inside quotes/functions if possible
            // For simple schema, basic split works
            const statements = schema.split(';').filter(s => s.trim() !== '');
            
            for (let statement of statements) {
                await connection.query(statement);
            }
            console.log('✅ Tables and Schema : APPLIED SUCCESSFULLY');
        } else {
            console.log('❌ schema.sql not found. Skipping table creation.');
        }

        console.log('\n✨ Database is fully initialized and ready!');
        process.exit(0);
    } catch (error) {
        console.error('\n🛑 Initialization FAILED:');
        console.error(error.message);
        process.exit(1);
    } finally {
        await connection.end();
    }
};

initDB();
