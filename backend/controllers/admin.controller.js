const User     = require('../models/User.model');
const Bin      = require('../models/Bin.model');
const WasteLog = require('../models/WasteLog.model');

// @GET /api/admin/stats
const getStats = async (req, res) => {
  try {
    const totalUsers    = await User.countDocuments();
    const totalBins     = await Bin.countDocuments();
    const totalLogs     = await WasteLog.countDocuments();
    const adminCount    = await User.countDocuments({ role: 'admin' });

    // Waste composition across all bins
    const composition = await WasteLog.aggregate([
      { $group: { _id: '$wasteType', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Recent registrations (last 7 days)
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const newUsers = await User.countDocuments({ createdAt: { $gte: weekAgo } });

    res.json({
      success: true,
      stats: { totalUsers, totalBins, totalLogs, adminCount, newUsers, composition }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/admin/users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @PUT /api/admin/users/:id/role
const changeRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!['admin','user'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Role must be admin or user.' });
    }
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, select: '-password' }
    );
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @DELETE /api/admin/users/:id
const deleteUser = async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot delete yourself.' });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    // Delete their bins and logs too
    const bins = await Bin.find({ owner: req.params.id });
    for (const bin of bins) {
      await WasteLog.deleteMany({ bin: bin._id });
    }
    await Bin.deleteMany({ owner: req.params.id });

    res.json({ success: true, message: 'User and all their data deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/admin/bins
const getAllBins = async (req, res) => {
  try {
    const bins = await Bin.find().populate('owner', 'name email');
    res.json({ success: true, bins });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/admin/logs
const getAllLogs = async (req, res) => {
  try {
    const logs = await WasteLog.find()
      .populate('user', 'name email')
      .populate('bin', 'name location')
      .sort({ detectedAt: -1 })
      .limit(50);
    res.json({ success: true, logs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getStats, getAllUsers, changeRole, deleteUser, getAllBins, getAllLogs };