const express = require('express');
const router = express.Router();
const { getAllResources, createResource, deleteResource } = require('../controllers/resourceController');
const { getLogs } = require('../controllers/auditController');
const { verifyToken, authorize } = require('../middleware/auth');

// Resources
router.get('/resources', verifyToken, getAllResources);                                         // All roles
router.post('/resources', verifyToken, authorize('Admin', 'Manager'), createResource);          // Admin + Manager
router.delete('/resources/:id', verifyToken, authorize('Admin'), deleteResource);               // Admin only

// Audit logs - Admin only
router.get('/audit-logs', verifyToken, authorize('Admin'), getLogs);

module.exports = router;
