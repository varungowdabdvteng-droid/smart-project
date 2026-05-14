const express = require('express');
const router = express.Router();
const { 
    getHabits, 
    createHabit, 
    logHabit, 
    unlogHabit, 
    deleteHabit 
} = require('../controllers/habitController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, getHabits)
    .post(protect, createHabit);

router.route('/:id')
    .delete(protect, deleteHabit);

router.route('/:id/log')
    .post(protect, logHabit)
    .delete(protect, unlogHabit);

module.exports = router;
