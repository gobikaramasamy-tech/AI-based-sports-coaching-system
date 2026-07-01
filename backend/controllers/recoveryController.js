const RecoveryStatus = require('../models/RecoveryStatus');
const Notification = require('../models/Notification');

exports.createRecoveryStatus = async (req, res, next) => {
  try {
    const { sleepHours, hydration, fatigue, mood, notes } = req.body;
    const recommendations = [];

    if (sleepHours < 7) {
      recommendations.push('Increase sleep to 7-8 hours to improve recovery.');
    }

    if (hydration < 2.5) {
      recommendations.push('Hydrate more consistently before the next session.');
    }

    if (fatigue > 6) {
      recommendations.push('Reduce intensity and prioritize mobility work.');
    }

    const recoveryStatus = await RecoveryStatus.create({
      userId: req.user._id,
      sleepHours,
      hydration,
      fatigue,
      mood,
      notes,
      recommendations,
    });

    await Notification.create({
      userId: req.user._id,
      title: 'Recovery update',
      body: 'Your recovery notes have been stored. Review the recommended plan for your next session.',
      type: 'recommendation',
    });

    res.status(201).json({ message: 'Recovery status saved.', recoveryStatus });
  } catch (error) {
    next(error);
  }
};

exports.getRecoveryStatus = async (req, res, next) => {
  try {
    const records = await RecoveryStatus.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(records);
  } catch (error) {
    next(error);
  }
};
