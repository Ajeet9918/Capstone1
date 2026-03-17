const Bin      = require('../models/Bin.model');
const WasteLog = require('../models/WasteLog.model');

// @GET /api/bins — get all bins for logged-in user
const getMyBins = async (req, res) => {
  try {
    const bins = await Bin.find({ owner: req.user._id });
    res.json({ success: true, bins });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/bins/:id/stats
const getBinStats = async (req, res) => {
  try {
    const bin = await Bin.findOne({ _id: req.params.id, owner: req.user._id });
    if (!bin) return res.status(404).json({ success: false, message: 'Bin not found.' });

    // Last 10 waste logs for this bin
    const logs = await WasteLog.find({ bin: bin._id })
      .sort({ detectedAt: -1 })
      .limit(10);

    // Waste composition totals
    const composition = await WasteLog.aggregate([
      { $match: { bin: bin._id } },
      { $group: { _id: '$wasteType', count: { $sum: 1 } } }
    ]);

    res.json({ success: true, bin, logs, composition });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @POST /api/bins/:id/log — log a waste detection event
const logWaste = async (req, res) => {
  try {
    const { wasteType, confidence, weight } = req.body;
    const bin = await Bin.findOne({ _id: req.params.id, owner: req.user._id });
    if (!bin) return res.status(404).json({ success: false, message: 'Bin not found.' });

    // Create log
    const log = await WasteLog.create({
      bin: bin._id,
      user: req.user._id,
      wasteType, confidence, weight
    });

    // Update bin fill level + total
    bin.fillLevels[wasteType] = Math.min(100, bin.fillLevels[wasteType] + 5);
    bin.totalSorted  += 1;
    bin.lastActivity  = new Date();
    await bin.save();

    res.status(201).json({ success: true, log, bin });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getMyBins, getBinStats, logWaste };