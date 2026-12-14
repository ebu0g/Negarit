const express = require('express');
const router = express.Router();

const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');
const {
  createGuide,
  getGuides,
  updateGuide,
  deleteGuide,
  getCitizenLearningContent,
  upload
} = require('../controllers/learningController');

// -------------------- Routes --------------------

// Create guide (Admin only)
router.post(
  '/guides',
  authMiddleware,                   // ✅ Authenticate user
  roleMiddleware(['main_admin', 'super_admin']),        // ✅ Only admins
  upload,                            // ✅ Handle file upload
  createGuide                       // ✅ Controller
);

// Get all guides (Authenticated users)
router.get(
  '/guides',
  authMiddleware,
  getGuides
);

router.get(
  '/guides/citizen',
  authMiddleware,
  getCitizenLearningContent
);

// Update guide (Admin only)
router.put(
  '/guides/:id',
  authMiddleware,
  roleMiddleware(['main_admin', 'super_admin']),
  upload,
  updateGuide
);

// Delete guide (Admin only)
router.delete(
  '/guides/:id',
  authMiddleware,
  roleMiddleware(['main_admin', 'super_admin']),
  deleteGuide
);

module.exports = router;
