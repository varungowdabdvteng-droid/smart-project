const express = require('express');
const router = express.Router();
const { 
    getGoals, 
    createGoal, 
    updateGoal, 
    deleteGoal,
    addMilestone,
    updateMilestone,
    deleteMilestone
} = require('../controllers/goalController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, getGoals)
    .post(protect, createGoal);

router.route('/:id')
    .put(protect, updateGoal)
    .delete(protect, deleteGoal);

router.post('/:id/milestones', protect, addMilestone);
router.put('/milestones/:id', protect, updateMilestone);
router.delete('/milestones/:id', protect, deleteMilestone);

module.exports = router;
