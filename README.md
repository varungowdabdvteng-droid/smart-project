# SmartLife Management System (SLMS)

A premium, full-stack DBMS productivity suite designed to help you manage every aspect of your life—from daily tasks and habits to long-term goals and personal finances. Built with a modern "Glassmorphism" aesthetic and a robust MERN-inspired architecture.

![SmartLife Dashboard](https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?auto=format&fit=crop&q=80&w=1200&h=600)

## ✨ Features

- **🚀 Interactive Dashboard**: Real-time visualization of your productivity trends, spending habits, and upcoming deadlines.
- **✅ Task Management**: Organize your day with prioritized tasks and due dates.
- **⚡ Habit Tracker**: Build consistency with daily/weekly tracking, streaks, and a visual calendar log.
- **🎯 Goal Setting**: Break down large objectives into actionable milestones and track your progress.
- **💰 Expense Tracker**: Master your finances with category-based spending analysis and CSV data export.
- **📓 Personal Journal**: Capture thoughts and memories in a clean, focused writing environment.
- **🔍 Global Search**: Command-palette style search (`Ctrl + K`) to find anything instantly.
- **🌓 Dynamic Themes**: Fluid switching between premium Dark and Light modes.
- **📱 Responsive Design**: Fully optimized for Desktop, Tablet, and Mobile devices.

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite, Recharts (Data Viz), Lucide Icons, Date-fns.
- **Backend**: Node.js, Express, MySQL (mysql2).
- **Security**: JWT Authentication, Bcrypt password hashing.
- **Design**: Custom Glassmorphism System, CSS Variables, Responsive Media Queries.

## 🔗 Quick Access (Local Development)
- **Frontend App**: [http://localhost:5173](http://localhost:5173)
- **Backend API**: [http://localhost:5000](http://localhost:5000)

> [!TIP]
> Ensure both the backend and frontend servers are running to experience the full functionality of the SmartLife Management System.

### 1. Prerequisites
- Node.js (v18+)
- MySQL Server

### 2. Database Setup
1. Create a database named `smart_life_db`.
2. Import the schema:
   ```bash
   mysql -u root -p smart_life_db < backend/schema.sql
   ```

### 3. Backend Configuration
1. Navigate to the `backend` folder.
2. Create a `.env` file (use the sample above).
3. Install dependencies and initialize the database:
   ```bash
   npm install
   node init-db.js       # Automatically creates DB and all tables
   node check-health.js  # Verifies everything is perfect
   node seed.js          # Seeds the database with demo data
   ```
4. Start the server:
   ```bash
   npm run dev
   ```

### 4. Frontend Configuration
1. Navigate to the `frontend` folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## 📸 Presentation Mode
To showcase the app's full capabilities, use the following credentials after running the seeding script:
- **Email**: `demo@example.com`
- **Password**: `password123`

## 📄 License
This project was built as part of a DBMS Mini Project.

---
Built with ❤️ for a better life.
