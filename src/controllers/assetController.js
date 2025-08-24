const Asset = require("../models/Asset");

exports.createAsset = async (req, res) => {
  try {
    const asset = new Asset({ ...req.body, status: "available" });
    await asset.save();
    res.status(201).json(asset);
  } catch (err) {
    next(err);
  }
};

exports.getAssets = async (req, res) => {
  try {
    const assets = await Asset.find().populate("assignedTo");
    res.json(assets);
  } catch (err) {
    next(err);
  }
};

exports.getAssetById = async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id).populate("assignedTo");
    if (!asset) return res.status(404).json({ message: "Asset not found" });
    res.json(asset);
  } catch (err) {
    next(err);
  }
};

exports.updateAsset = async (req, res) => {
  try {
    const asset = await Asset.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!asset) return res.status(404).json({ message: "Asset not found" });
    res.json(asset);
  } catch (err) {
    next(err);
  }
};

exports.deleteAsset = async (req, res) => {
  try {
    const asset = await Asset.findByIdAndDelete(req.params.id);
    if (!asset) return res.status(404).json({ message: "Asset not found" });
    res.json({ message: "Asset deleted" });
  } catch (err) {
    next(err);
  }
};

// Assign asset to employee
exports.assignAsset = async (req, res) => {
  try {
    const { employeeId, dueDate } = req.body;
    const asset = await Asset.findById(req.params.id);
    if (!asset) return res.status(404).json({ message: "Asset not found" });
    if (asset.status === "assigned")
      return res.status(400).json({ message: "Asset already assigned" });
    asset.assignedTo = employeeId;
    asset.status = "assigned";
    asset.assignedDate = new Date();
    asset.dueDate = dueDate ? new Date(dueDate) : null;
    asset.assetHistory.push({
      employee: employeeId,
      action: "assigned",
      date: new Date(),
    });
    await asset.save();
    res.json(asset);
  } catch (err) {
    next(err);
  }
};

// Return asset
exports.returnAsset = async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id);
    if (!asset) return res.status(404).json({ message: "Asset not found" });
    if (asset.status !== "assigned")
      return res.status(400).json({ message: "Asset is not assigned" });
    asset.status = "returned";
    asset.returnDate = new Date();
    asset.assetHistory.push({
      employee: asset.assignedTo,
      action: "returned",
      date: new Date(),
    });
    asset.assignedTo = null;
    asset.dueDate = null;
    await asset.save();
    res.json(asset);
  } catch (err) {
    next(err);
  }
};

// Mark asset as lost
exports.markAssetLost = async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id);
    if (!asset) return res.status(404).json({ message: "Asset not found" });
    asset.status = "lost";
    asset.assetHistory.push({
      employee: asset.assignedTo,
      action: "lost",
      date: new Date(),
    });
    await asset.save();
    res.json(asset);
  } catch (err) {
    next(err);
  }
};

// Get asset history
exports.getAssetHistory = async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id);
    if (!asset) return res.status(404).json({ message: "Asset not found" });
    res.json(asset.assetHistory);
  } catch (err) {
    next(err);
  }
};

// Notification stub for overdue returns (to be scheduled via cron)
exports.checkOverdueAssets = async (req, res) => {
  try {
    const now = new Date();
    const overdueAssets = await Asset.find({
      status: "assigned",
      dueDate: { $lt: now },
    }).populate("assignedTo");
    // TODO: Send notifications to assignedTo and HR/Admin
    res.json({ overdue: overdueAssets.length });
  } catch (err) {
    next(err);
  }
};
