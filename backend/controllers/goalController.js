const Goal = require('../models/goalModel');

// @desc    Get all goals
// @route   GET /api/goals
// @access  Private
const getGoals = async (req, res, next) => {
    try {
        const { search } = req.query;
        const goals = await Goal.getAll(req.user.id, { search });
        const goalsWithMilestones = await Promise.all(goals.map(async (goal) => {
            const milestones = await Goal.getMilestones(goal.id);
            return { ...goal, milestones };
        }));
        res.status(200).json(goalsWithMilestones);
    } catch (error) {
        next(error);
    }
};

// @desc    Create new goal
// @route   POST /api/goals
// @access  Private
const createGoal = async (req, res, next) => {
    try {
        const { title, description, target_date } = req.body;

        if (!title) {
            res.status(400);
            throw new Error('Please add a goal title');
        }

        const goalId = await Goal.create({
            user_id: req.user.id,
            title,
            description,
            target_date
        });

        const newGoal = await Goal.getById(goalId, req.user.id);
        res.status(201).json(newGoal);
    } catch (error) {
        next(error);
    }
};

// @desc    Update goal
// @route   PUT /api/goals/:id
// @access  Private
const updateGoal = async (req, res, next) => {
    try {
        const { title, description, target_date, status } = req.body;
        const goalId = req.params.id;

        const goal = await Goal.getById(goalId, req.user.id);
        if (!goal) {
            res.status(404);
            throw new Error('Goal not found');
        }

        const updated = await Goal.update(goalId, req.user.id, {
            title: title || goal.title,
            description: description || goal.description,
            target_date: target_date || goal.target_date,
            status: status || goal.status
        });

        const updatedGoal = await Goal.getById(goalId, req.user.id);
        res.status(200).json(updatedGoal);
    } catch (error) {
        next(error);
    }
};

// @desc    Delete goal
// @route   DELETE /api/goals/:id
// @access  Private
const deleteGoal = async (req, res, next) => {
    try {
        const goalId = req.params.id;
        const goal = await Goal.getById(goalId, req.user.id);

        if (!goal) {
            res.status(404);
            throw new Error('Goal not found');
        }

        await Goal.delete(goalId, req.user.id);
        res.status(200).json({ id: goalId, message: 'Goal removed' });
    } catch (error) {
        next(error);
    }
};

// @desc    Add milestone to goal
// @route   POST /api/goals/:id/milestones
// @access  Private
const addMilestone = async (req, res, next) => {
    try {
        const { title } = req.body;
        const goalId = req.params.id;

        const goal = await Goal.getById(goalId, req.user.id);
        if (!goal) {
            res.status(404);
            throw new Error('Goal not found');
        }

        const milestoneId = await Goal.addMilestone(goalId, title);
        res.status(201).json({ id: milestoneId, goal_id: goalId, title, status: 'Pending' });
    } catch (error) {
        next(error);
    }
};

// @desc    Update milestone
// @route   PUT /api/goals/milestones/:id
// @access  Private
const updateMilestone = async (req, res, next) => {
    try {
        const { status } = req.body;
        const milestoneId = req.params.id;

        const updated = await Goal.updateMilestone(milestoneId, status);
        res.status(200).json({ id: milestoneId, status });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete milestone
// @route   DELETE /api/goals/milestones/:id
// @access  Private
const deleteMilestone = async (req, res, next) => {
    try {
        const milestoneId = req.params.id;
        await Goal.deleteMilestone(milestoneId);
        res.status(200).json({ id: milestoneId, message: 'Milestone removed' });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getGoals,
    createGoal,
    updateGoal,
    deleteGoal,
    addMilestone,
    updateMilestone,
    deleteMilestone
};
