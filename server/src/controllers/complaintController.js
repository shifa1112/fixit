const Complaint = require('../models/Complaint');

function badRequest(res, message) {
  return res.status(400).json({ message });
}

// Match a location ignoring case and extra/trailing spaces
function locationRegex(location) {
  const normalized = location.trim().replace(/\s+/g, ' ');
  const escaped = normalized
    .split(' ')
    .map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('\\s+');
  return new RegExp(`^\\s*${escaped}\\s*$`, 'i');
}

// POST /api/complaints - resident creates a complaint
async function createComplaint(req, res) {
  const { title, description, category, location, priority } = req.body || {};

  if (typeof title !== 'string' || title.trim() === '') {
    return badRequest(res, 'Title is required');
  }
  if (typeof description !== 'string' || description.trim() === '') {
    return badRequest(res, 'Description is required');
  }
  if (!['water', 'electricity', 'cleaning', 'other'].includes(category)) {
    return badRequest(res, 'Category must be one of: water, electricity, cleaning, other');
  }
  if (typeof location !== 'string' || location.trim() === '') {
    return badRequest(res, 'Location is required');
  }
  if (priority && !['low', 'medium', 'high'].includes(priority)) {
    return badRequest(res, 'Priority must be one of: low, medium, high');
  }

  // Duplicate check: unresolved complaints with same category and location (case-insensitive, ignore extra spaces)
  // Returns no personal details about any existing complaint
  const existing = await Complaint.findOne({
    category,
    location: locationRegex(location),
    status: { $ne: 'resolved' },
  });

  if (existing) {
    return res.status(409).json({
      message: 'An unresolved complaint with the same category and location already exists',
    });
  }

  const complaint = await Complaint.create({
    title: title.trim(),
    description: description.trim(),
    category,
    location: location.trim(),
    priority: priority || 'medium',
    status: 'open',
    createdBy: req.user.id,
  });

  res.status(201).json({
    id: complaint._id,
    title: complaint.title,
    description: complaint.description,
    category: complaint.category,
    location: complaint.location,
    priority: complaint.priority,
    status: complaint.status,
    createdAt: complaint.createdAt,
  });
}

// GET /api/complaints - list complaints (residents see own, admins see all)
async function listComplaints(req, res) {
  let query = {};

  // Residents see only their own complaints
  if (req.user.role === 'resident') {
    query.createdBy = req.user.id;
  }

  const complaints = await Complaint.find(query)
    .select('-history')
    .sort({ createdAt: -1 });

  res.json(complaints);
}

// GET /api/complaints/:id - single complaint with history
async function getComplaint(req, res) {
  const complaint = await Complaint.findById(req.params.id);

  if (!complaint) {
    return res.status(404).json({ message: 'Complaint not found' });
  }

  // Residents can only see their own complaints
  if (req.user.role === 'resident' && complaint.createdBy.toString() !== req.user.id) {
    return res.status(403).json({ message: 'Not authorized to view this complaint' });
  }

  res.json(complaint);
}

// PATCH /api/complaints/:id/status - admin changes status with history entry
async function updateStatus(req, res) {
  const { status } = req.body || {};

  if (!['open', 'in_progress', 'resolved'].includes(status)) {
    return badRequest(res, 'Status must be one of: open, in_progress, resolved');
  }

  const complaint = await Complaint.findById(req.params.id);

  if (!complaint) {
    return res.status(404).json({ message: 'Complaint not found' });
  }

  // Reopening a resolved complaint is blocked when another unresolved
  // complaint has the same category and (normalized) location.
  if (complaint.status === 'resolved' && status !== 'resolved') {
    const conflict = await Complaint.findOne({
      _id: { $ne: complaint._id },
      category: complaint.category,
      location: locationRegex(complaint.location),
      status: { $ne: 'resolved' },
    });
    if (conflict) {
      return res.status(409).json({
        message:
          'Cannot reopen: an unresolved complaint with the same category and location already exists',
      });
    }
  }

  complaint.status = status;
  complaint.history.push({
    status,
    changedBy: req.user.id,
  });

  await complaint.save();

  res.json({
    id: complaint._id,
    title: complaint.title,
    description: complaint.description,
    category: complaint.category,
    location: complaint.location,
    priority: complaint.priority,
    status: complaint.status,
    history: complaint.history,
    updatedAt: complaint.updatedAt,
  });
}

module.exports = {
  createComplaint,
  listComplaints,
  getComplaint,
  updateStatus,
};