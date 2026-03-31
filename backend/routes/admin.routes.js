const express = require('express');
const router  = express.Router();
const { protect, adminOnly } = require('../middleware/auth.middleware');
const {
  getStats, getAllUsers, changeRole,
  deleteUser, getAllBins, getAllLogs
} = require('../controllers/admin.controller');

// All admin routes require login + admin role
router.use(protect, adminOnly);

router.get('/stats',              getStats);
router.get('/users',              getAllUsers);
router.put('/users/:id/role',     changeRole);
router.delete('/users/:id',       deleteUser);
router.get('/bins',               getAllBins);
router.get('/logs',               getAllLogs);

module.exports = router;