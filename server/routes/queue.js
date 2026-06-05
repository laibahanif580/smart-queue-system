const express = require('express');
const router = express.Router();
const Queue = require('../models/Queue');
const { protect, adminOnly } = require('../middleware/auth');

// GET /api/queue — Get all active queues (public)
router.get('/', async (req, res) => {
  try {
    const queues = await Queue.find({ isActive: true })
      .populate('users.user', 'name email')
      .populate('createdBy', 'name');

    const formatted = queues.map((q) => ({
      _id: q._id,
      queueName: q.queueName,
      description: q.description,
      avgServiceTime: q.avgServiceTime,
      isActive: q.isActive,
      createdAt: q.createdAt,
      createdBy: q.createdBy,
      users: q.users.filter((u) => u.status === 'waiting'),
      totalWaiting: q.users.filter((u) => u.status === 'waiting').length,
    }));

    res.json({ success: true, queues: formatted });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/queue/:id — Get single queue
router.get('/:id', protect, async (req, res) => {
  try {
    const queue = await Queue.findById(req.params.id)
      .populate('users.user', 'name email')
      .populate('createdBy', 'name');

    if (!queue) return res.status(404).json({ success: false, message: 'Queue not found' });

    res.json({ success: true, queue });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/queue/create — Admin creates a queue
router.post('/create', protect, adminOnly, async (req, res) => {
  try {
    const { queueName, description, avgServiceTime } = req.body;

    if (!queueName) {
      return res.status(400).json({ success: false, message: 'Queue name is required' });
    }

    const queue = await Queue.create({
      queueName,
      description,
      avgServiceTime: avgServiceTime || 5,
      createdBy: req.user._id,
    });

    res.status(201).json({ success: true, message: 'Queue created successfully', queue });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/queue/join-queue — User joins a queue
router.post('/join-queue', protect, async (req, res) => {
  try {
    const { queueId } = req.body;

    if (!queueId) {
      return res.status(400).json({ success: false, message: 'Queue ID is required' });
    }

    const queue = await Queue.findById(queueId);
    if (!queue) return res.status(404).json({ success: false, message: 'Queue not found' });
    if (!queue.isActive) return res.status(400).json({ success: false, message: 'This queue is not active' });

    // Check if user already in queue
    const alreadyInQueue = queue.users.some(
      (u) => u.user.toString() === req.user._id.toString() && u.status === 'waiting'
    );
    if (alreadyInQueue) {
      return res.status(400).json({ success: false, message: 'You are already in this queue' });
    }

    queue.ticketCounter += 1;
    queue.users.push({
      user: req.user._id,
      ticketNumber: queue.ticketCounter,
      status: 'waiting',
    });

    await queue.save();
    await queue.populate('users.user', 'name email');

    const userEntry = queue.users.find(
      (u) => u.user._id.toString() === req.user._id.toString() && u.status === 'waiting'
    );
    const waitingUsers = queue.users.filter((u) => u.status === 'waiting');
    const position = waitingUsers.findIndex((u) => u._id.toString() === userEntry._id.toString()) + 1;
    const estimatedWait = (position - 1) * queue.avgServiceTime;

    res.json({
      success: true,
      message: 'Successfully joined the queue!',
      ticketNumber: userEntry.ticketNumber,
      position,
      estimatedWait,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/queue/my-status/:queueId — User checks their position
router.get('/my-status/:queueId', protect, async (req, res) => {
  try {
    const queue = await Queue.findById(req.params.queueId).populate('users.user', 'name email');
    if (!queue) return res.status(404).json({ success: false, message: 'Queue not found' });

    const waitingUsers = queue.users.filter((u) => u.status === 'waiting');
    const userEntry = waitingUsers.find((u) => u.user._id.toString() === req.user._id.toString());

    if (!userEntry) {
      return res.json({ success: true, inQueue: false, message: 'You are not in this queue' });
    }

    const position = waitingUsers.findIndex((u) => u._id.toString() === userEntry._id.toString()) + 1;
    const estimatedWait = (position - 1) * queue.avgServiceTime;

    res.json({
      success: true,
      inQueue: true,
      position,
      estimatedWait,
      ticketNumber: userEntry.ticketNumber,
      totalWaiting: waitingUsers.length,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/queue/next-user — Admin calls next user
router.post('/next-user', protect, adminOnly, async (req, res) => {
  try {
    const { queueId } = req.body;

    const queue = await Queue.findById(queueId).populate('users.user', 'name email');
    if (!queue) return res.status(404).json({ success: false, message: 'Queue not found' });

    const nextEntry = queue.users.find((u) => u.status === 'waiting');
    if (!nextEntry) {
      return res.status(400).json({ success: false, message: 'No users waiting in queue' });
    }

    nextEntry.status = 'called';
    await queue.save();

    res.json({
      success: true,
      message: `Calling ticket #${nextEntry.ticketNumber} — ${nextEntry.user.name}`,
      calledUser: {
        name: nextEntry.user.name,
        email: nextEntry.user.email,
        ticketNumber: nextEntry.ticketNumber,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/queue/leave-queue — User leaves a queue
router.delete('/leave-queue', protect, async (req, res) => {
  try {
    const { queueId } = req.body;

    const queue = await Queue.findById(queueId);
    if (!queue) return res.status(404).json({ success: false, message: 'Queue not found' });

    const entryIndex = queue.users.findIndex(
      (u) => u.user.toString() === req.user._id.toString() && u.status === 'waiting'
    );

    if (entryIndex === -1) {
      return res.status(400).json({ success: false, message: 'You are not in this queue' });
    }

    queue.users.splice(entryIndex, 1);
    await queue.save();

    res.json({ success: true, message: 'You have left the queue' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/queue/remove-user — Admin removes a user
router.delete('/remove-user', protect, adminOnly, async (req, res) => {
  try {
    const { queueId, entryId } = req.body;

    const queue = await Queue.findById(queueId);
    if (!queue) return res.status(404).json({ success: false, message: 'Queue not found' });

    const entryIndex = queue.users.findIndex((u) => u._id.toString() === entryId);
    if (entryIndex === -1) {
      return res.status(404).json({ success: false, message: 'User entry not found in queue' });
    }

    queue.users.splice(entryIndex, 1);
    await queue.save();

    res.json({ success: true, message: 'User removed from queue' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/queue/:id/toggle — Admin toggles queue active state
router.put('/:id/toggle', protect, adminOnly, async (req, res) => {
  try {
    const queue = await Queue.findById(req.params.id);
    if (!queue) return res.status(404).json({ success: false, message: 'Queue not found' });

    queue.isActive = !queue.isActive;
    await queue.save();

    res.json({ success: true, message: `Queue ${queue.isActive ? 'activated' : 'deactivated'}`, queue });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/queue/:id — Admin deletes queue
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const queue = await Queue.findByIdAndDelete(req.params.id);
    if (!queue) return res.status(404).json({ success: false, message: 'Queue not found' });

    res.json({ success: true, message: 'Queue deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
