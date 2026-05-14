const Habit = require('../models/habitModel');

// @desc    Get all habits
// @route   GET /api/habits
// @access  Private
const getHabits = async (req, res, next) => {
    try {
        const { search } = req.query;
        const habits = await Habit.getAll(req.user.id, search);
        
        // Fetch logs for each habit to calculate streaks or status
        const habitsWithLogs = await Promise.all(habits.map(async (habit) => {
            const logs = await Habit.getLogs(habit.id);
            return { ...habit, logs };
        }));

        res.status(200).json(habitsWithLogs);
    } catch (error) {
        next(error);
    }
};

// @desc    Create new habit
// @route   POST /api/habits
// @access  Private
const createHabit = async (req, res, next) => {
    try {
        const { name, frequency, goal_days } = req.body;

        if (!name) {
            res.status(400);
            throw new Error('Please add a habit name');
        }

        const habitId = await Habit.create({
            user_id: req.user.id,
            name,
            frequency,
            goal_days
        });

        const newHabit = await Habit.getById(habitId, req.user.id);
        res.status(201).json(newHabit);
    } catch (error) {
        next(error);
    }
};

// @desc    Log habit completion
// @route   POST /api/habits/:id/log
// @access  Private
const logHabit = async (req, res, next) => {
    try {
        const { date } = req.body; // YYYY-MM-DD
        const habitId = req.params.id;

        const habit = await Habit.getById(habitId, req.user.id);
        if (!habit) {
            res.status(404);
            throw new Error('Habit not found');
        }

        const success = await Habit.logHabit(habitId, date);
        res.status(200).json({ success, message: 'Habit logged' });
    } catch (error) {
        next(error);
    }
};

// @desc    Unlog habit completion
// @route   DELETE /api/habits/:id/log
// @access  Private
const unlogHabit = async (req, res, next) => {
    try {
        const { date } = req.query; // YYYY-MM-DD
        const habitId = req.params.id;

        const habit = await Habit.getById(habitId, req.user.id);
        if (!habit) {
            res.status(404);
            throw new Error('Habit not found');
        }

        const success = await Habit.unlogHabit(habitId, date);
        res.status(200).json({ success, message: 'Habit unlogged' });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete habit
// @route   DELETE /api/habits/:id
// @access  Private
const deleteHabit = async (req, res, next) => {
    try {
        const habitId = req.params.id;
        const habit = await Habit.getById(habitId, req.user.id);

        if (!habit) {
            res.status(404);
            throw new Error('Habit not found');
        }

        const deleted = await Habit.delete(habitId, req.user.id);
        res.status(200).json({ id: habitId, message: 'Habit removed' });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getHabits,
    createHabit,
    logHabit,
    unlogHabit,
    deleteHabit
};
