const Task = require('../models/taskModel');
const { createNotification } = require('./notificationController');

// @desc    Get all tasks for user
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res, next) => {
    try {
        const { status, priority, search } = req.query;
        const tasks = await Task.getAll(req.user.id, { status, priority, search });
        res.status(200).json(tasks);
    } catch (error) {
        next(error);
    }
};

// @desc    Create new task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res, next) => {
    try {
        const { title, description, priority, due_date } = req.body;

        if (!title) {
            res.status(400);
            throw new Error('Please add a task title');
        }

        const taskId = await Task.create({
            user_id: req.user.id,
            title,
            description,
            priority,
            due_date
        });

        const newTask = await Task.getById(taskId, req.user.id);
        
        await createNotification(req.user.id, `New task created: ${title}`, 'task', req.app.get('io'));

        res.status(201).json(newTask);
    } catch (error) {
        next(error);
    }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res, next) => {
    try {
        const { title, description, priority, due_date, status } = req.body;
        const taskId = req.params.id;

        const task = await Task.getById(taskId, req.user.id);
        if (!task) {
            res.status(404);
            throw new Error('Task not found');
        }

        const updated = await Task.update(taskId, req.user.id, {
            title: title || task.title,
            description: description || task.description,
            priority: priority || task.priority,
            due_date: due_date || task.due_date,
            status: status || task.status
        });

        if (updated) {
            const updatedTask = await Task.getById(taskId, req.user.id);
            res.status(200).json(updatedTask);
        } else {
            res.status(400);
            throw new Error('Could not update task');
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res, next) => {
    try {
        const taskId = req.params.id;
        const task = await Task.getById(taskId, req.user.id);

        if (!task) {
            res.status(404);
            throw new Error('Task not found');
        }

        const deleted = await Task.delete(taskId, req.user.id);
        if (deleted) {
            res.status(200).json({ id: taskId, message: 'Task removed' });
        } else {
            res.status(400);
            throw new Error('Could not delete task');
        }
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getTasks,
    createTask,
    updateTask,
    deleteTask
};
