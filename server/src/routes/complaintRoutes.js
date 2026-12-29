const express = require('express');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const {
  createComplaint,
  listComplaints,
  getComplaint,
  updateStatus,
} = require('../controllers/complaintController');

const router = express.Router();

router.post('/', protect, createComplaint);

router.get('/', protect, listComplaints);

router.get('/:id', protect, getComplaint);

router.patch(
  '/:id/status',
  protect,
  adminOnly,
  updateStatus
);

module.exports = router;