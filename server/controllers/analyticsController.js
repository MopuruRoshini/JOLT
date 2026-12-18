const asyncHandler = require('../utils/asyncHandler');
const analyticsService = require('../services/analyticsService');

exports.getOverview = asyncHandler(async (req, res) => {
  const overview = await analyticsService.getOverviewStats(req.user._id);
  res.status(200).json({
    success: true,
    data: overview,
  });
});

exports.getProductivity = asyncHandler(async (req, res) => {
  const productivity = await analyticsService.getProductivitySeries(req.user._id);
  res.status(200).json({
    success: true,
    data: productivity,
  });
});

exports.getDistribution = asyncHandler(async (req, res) => {
  const distribution = await analyticsService.getDistributionStats(req.user._id);
  res.status(200).json({
    success: true,
    data: distribution,
  });
});
