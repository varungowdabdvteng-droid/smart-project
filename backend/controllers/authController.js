const User = require('../models/userModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const db = require('../config/db');

// Generate JWT
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res, next) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            res.status(400);
            throw new Error('Please add all fields');
        }

        // Check if user exists by email
        const userExists = await User.findByEmail(email);
        if (userExists) {
            res.status(400);
            throw new Error('User already exists with this email');
        }

        // Check if username is taken
        const usernameExists = await User.findByUsername(username);
        if (usernameExists) {
            res.status(400);
            throw new Error('Username is already taken');
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user
        const userId = await User.create(username, email, hashedPassword);

        if (userId) {
            res.status(201).json({
                _id: userId,
                username,
                email,
                token: generateToken(userId),
            });
        } else {
            res.status(400);
            throw new Error('Invalid user data');
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Check for user email
        const user = await User.findByEmail(email);

        if (user && (await bcrypt.compare(password, user.password))) {
            res.json({
                _id: user.id,
                username: user.username,
                email: user.email,
                avatar: user.avatar,
                theme_preference: user.theme_preference,
                monthly_budget: user.monthly_budget,
                token: generateToken(user.id),
            });
        } else {
            res.status(401);
            throw new Error('Invalid credentials');
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Get user data
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id);
        res.status(200).json(user);
    } catch (error) {
        next(error);
    }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res, next) => {
    try {
        const { username, email, avatar, theme_preference } = req.body;
        const user = await User.findById(req.user.id);

        if (!user) {
            res.status(404);
            throw new Error('User not found');
        }

        const updated = await User.updateProfile(req.user.id, {
            username: username || user.username,
            email: email || user.email,
            avatar: avatar || user.avatar,
            theme_preference: theme_preference || user.theme_preference,
            monthly_budget: req.body.monthly_budget || user.monthly_budget
        });

        if (updated) {
            const updatedUser = await User.findById(req.user.id);
            res.status(200).json(updatedUser);
        } else {
            res.status(400);
            throw new Error('Could not update profile');
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Update user password
// @route   PUT /api/auth/password
// @access  Private
const updatePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const [user] = await db.execute('SELECT * FROM users WHERE id = ?', [req.user.id]);
        
        if (!user[0]) {
            res.status(404);
            throw new Error('User not found');
        }

        const isMatch = await bcrypt.compare(currentPassword, user[0].password);
        if (!isMatch) {
            res.status(401);
            throw new Error('Current password is incorrect');
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);
        
        await User.updatePassword(req.user.id, hashedPassword);
        res.status(200).json({ message: 'Password updated successfully' });
    } catch (error) {
        next(error);
    }
};

// @desc    Update user avatar
// @route   POST /api/auth/avatar
// @access  Private
const updateAvatar = async (req, res, next) => {
    try {
        if (!req.file) {
            res.status(400);
            throw new Error('Please upload a file');
        }

        const avatarPath = `/uploads/${req.file.filename}`;
        const user = await User.findById(req.user.id);
        
        await User.updateProfile(req.user.id, {
            ...user,
            avatar: avatarPath,
            monthly_budget: user.monthly_budget // Ensure this is explicitly passed if needed
        });

        res.status(200).json({ avatar: avatarPath });
    } catch (error) {
        next(error);
    }
};

// @desc    Export all user data
// @route   GET /api/auth/export
// @access  Private
const exportUserData = async (req, res, next) => {
    try {
        const userId = req.user.id;
        
        const [tasks] = await db.execute('SELECT * FROM tasks WHERE user_id = ?', [userId]);
        const [habits] = await db.execute('SELECT * FROM habits WHERE user_id = ?', [userId]);
        const [goals] = await db.execute('SELECT * FROM goals WHERE user_id = ?', [userId]);
        const [milestones] = await db.execute('SELECT m.* FROM milestones m JOIN goals g ON m.goal_id = g.id WHERE g.user_id = ?', [userId]);
        const [transactions] = await db.execute('SELECT * FROM transactions WHERE user_id = ?', [userId]);
        const [notes] = await db.execute('SELECT * FROM notes WHERE user_id = ?', [userId]);

        const exportData = {
            profile: await User.findById(userId),
            tasks,
            habits,
            goals: goals.map(g => ({
                ...g,
                milestones: milestones.filter(m => m.goal_id === g.id)
            })),
            transactions,
            notes,
            exportedAt: new Date().toISOString()
        };

        res.status(200).json(exportData);
    } catch (error) {
        next(error);
    }
};

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;
        const user = await User.findByEmail(email);

        if (!user) {
            res.status(404);
            throw new Error('User not found with this email');
        }

        // Create reset token
        const resetToken = crypto.randomBytes(20).toString('hex');
        const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour

        await User.setResetToken(user.id, resetToken, resetTokenExpiry);

        // In a real app, send email. Here we just return it for simulation.
        res.status(200).json({ 
            message: 'Reset token generated (Simulated Email)',
            resetUrl: `http://localhost:5173/reset-password/${resetToken}`
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Reset password
// @route   POST /api/auth/reset-password/:token
// @access  Public
const resetPassword = async (req, res, next) => {
    try {
        const { token } = req.params;
        const { password } = req.body;

        const user = await User.findByResetToken(token);
        if (!user) {
            res.status(400);
            throw new Error('Invalid or expired reset token');
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        await User.updatePassword(user.id, hashedPassword);
        res.status(200).json({ message: 'Password reset successful' });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    registerUser,
    loginUser,
    getMe,
    updateProfile,
    updatePassword,
    updateAvatar,
    exportUserData,
    forgotPassword,
    resetPassword
};
