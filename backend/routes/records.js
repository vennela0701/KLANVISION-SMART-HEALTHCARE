import { Router } from 'express';
import Record from '../models/Record.js';
import { protect, authorize } from '../middleware/auth.js';

const r = Router();

const allowedStatuses = [
  'Open',
  'In Progress',
  'Completed',
  'Cancelled'
];

// Admin: View and search all records
r.get('/', protect, authorize('admin'), async (req, res) => {
  try {
    const q = String(req.query.q || '').trim();

    // Escape special regex characters
    const safeQuery = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const filter = q
      ? {
          $or: [
            { title: { $regex: safeQuery, $options: 'i' } },
            { description: { $regex: safeQuery, $options: 'i' } },
            { category: { $regex: safeQuery, $options: 'i' } }
          ]
        }
      : {};

    const records = await Record.find(filter)
      .populate('owner', 'name role')
      .sort({ createdAt: -1 });

    return res.json(records);
  } catch (error) {
    console.error('Fetch records error:', error.message);
    return res.status(500).json({
      message: 'Unable to fetch records.'
    });
  }
});

// Admin: Create a record
r.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const { title, description, category } = req.body;

    if (
      typeof title !== 'string' ||
      !title.trim() ||
      typeof description !== 'string' ||
      !description.trim()
    ) {
      return res.status(400).json({
        message: 'Title and description are required.'
      });
    }

    const record = await Record.create({
      title: title.trim(),
      description: description.trim(),
      category:
        typeof category === 'string' && category.trim()
          ? category.trim()
          : 'General',
      owner: req.user.id
    });

    return res.status(201).json(record);
  } catch (error) {
    console.error('Create record error:', error.message);
    return res.status(500).json({
      message: 'Unable to create record.'
    });
  }
});

// Admin: Update a record
r.patch('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const { status } = req.body;

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: 'Invalid record status.'
      });
    }

    const record = await Record.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!record) {
      return res.status(404).json({
        message: 'Record not found.'
      });
    }

    return res.json(record);
  } catch (error) {
    console.error('Update record error:', error.message);
    return res.status(400).json({
      message: 'Unable to update record.'
    });
  }
});

// Admin: Delete a record
r.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const record = await Record.findByIdAndDelete(req.params.id);

    if (!record) {
      return res.status(404).json({
        message: 'Record not found.'
      });
    }

    return res.json({
      message: 'Record deleted successfully.'
    });
  } catch (error) {
    return res.status(400).json({
      message: 'Unable to delete record.'
    });
  }
});

export default r;