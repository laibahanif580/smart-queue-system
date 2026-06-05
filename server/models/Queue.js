const mongoose = require('mongoose');

const queueEntrySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  joinedAt: {
    type: Date,
    default: Date.now,
  },
  status: {
    type: String,
    enum: ['waiting', 'called', 'served'],
    default: 'waiting',
  },
  ticketNumber: {
    type: Number,
    required: true,
  },
});

const queueSchema = new mongoose.Schema(
  {
    queueName: {
      type: String,
      required: [true, 'Queue name is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    avgServiceTime: {
      type: Number,
      default: 5, // minutes per person
    },
    ticketCounter: {
      type: Number,
      default: 0,
    },
    users: [queueEntrySchema],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

// Virtual for active waiting users
queueSchema.virtual('waitingCount').get(function () {
  return this.users.filter((u) => u.status === 'waiting').length;
});

module.exports = mongoose.model('Queue', queueSchema);
