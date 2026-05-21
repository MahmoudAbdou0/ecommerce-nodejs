const Testimonial = require("../models/testimonial.model");
const catchAsync = require("../utils/catchAsync.util");
const AppError = require("../utils/appError.util");
const APIFeatures = require("../utils/apiFeatures.util");
const { successResponse } = require("../utils/apiResponse.util");

// =====================
// CREATE TESTIMONIAL
// =====================
exports.createTestimonial = catchAsync(async (req, res, next) => {
  const testimonial = await Testimonial.create({
    user: req.user._id,
    comment: req.body.comment,
    stars: req.body.stars,
  });

  successResponse(res, 201, "Testimonial added successfully", testimonial);
});

// =====================
// GET ALL (ADMIN)
// =====================
exports.getAllTestimonials = catchAsync(async (req, res, next) => {
  const features = new APIFeatures(Testimonial.find(), req.query)
    .filter()
    .search()
    .sort();

  await features.paginate(Testimonial);
  const testimonials = await features.query;

  successResponse(res, 200, "Testimonials loaded successfully", testimonials, {
    meta: {
      pagination: features.pagination,
      results: testimonials.length,
    },
  });
});

// =====================
// GET APPROVED ONLY (PUBLIC)
// =====================
exports.getApprovedTestimonials = catchAsync(async (req, res, next) => {
  const testimonials = await Testimonial.find({ status: "approved" });

  successResponse(
    res,
    200,
    "Approved testimonials loaded successfully",
    testimonials,
    { results: testimonials.length },
  );
});

// =====================
// UPDATE STATUS (ADMIN)
// =====================
exports.updateStatus = catchAsync(async (req, res, next) => {
  const testimonial = await Testimonial.findById(req.params.id);

  if (!testimonial) {
    return next(new AppError("Testimonial not found", 404));
  }

  testimonial.status = req.body.status;
  await testimonial.save();

  successResponse(res, 200, "Testimonial updated successfully", testimonial);
});

// =====================
// DELETE (SOFT DELETE)
// =====================
exports.deleteTestimonial = catchAsync(async (req, res, next) => {
  const testimonial = await Testimonial.findById(req.params.id);

  if (!testimonial) {
    return next(new AppError("Testimonial not found", 404));
  }

  testimonial.isDeleted = true;
  await testimonial.save();

  successResponse(res, 200, "Testimonial deleted successfully", testimonial);
});

// =====================
// RESTORE TESTIMONIAL
// =====================
exports.restoreTestimonial = catchAsync(async (req, res, next) => {
  const testimonial = await Testimonial.findById(req.params.id);

  if (!testimonial) {
    return next(new AppError("Testimonial not found", 404));
  }

  testimonial.isDeleted = false;
  await testimonial.save();

  successResponse(res, 200, "Testimonial restored successfully", testimonial);
});

// =====================
// GET MY TESTIMONIAL
// =====================
exports.getMyTestimonial = catchAsync(async (req, res, next) => {
  const testimonial = await Testimonial.findOne({ user: req.user._id, isDeleted: false });

  if (!testimonial) {
    return next(new AppError("You haven't submitted a testimonial yet", 404));
  }

  successResponse(res, 200, "Your testimonial loaded successfully", testimonial);
});
