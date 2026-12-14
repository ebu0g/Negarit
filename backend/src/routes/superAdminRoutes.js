const express = require('express');
const router = express.Router();
const superController = require('../controllers/superAdminController');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateInput');

router.post('/main-admins', authMiddleware, roleMiddleware(['super_admin']), validate(['full_name','phone_number','password','region']), superController.createMainAdmin);
router.get('/main-admins', authMiddleware, roleMiddleware(['super_admin']), superController.listMainAdmins);
router.patch('/main-admins/:adminId', authMiddleware, roleMiddleware(['super_admin']), superController.toggleMainAdmin);

module.exports = router;
