const Category = require("../models/category.model");
const catchAsync = require("../utils/catchAsync.util");
const APIFeatures = require("../utils/apiFeatures.util");
const AppError = require("../utils/appError.util");
const { successResponse } = require("../utils/apiResponse.util");

// =====================
// CREATE CATEGORY
// =====================
exports.createCategory = catchAsync(async (req, res, next) => {
  const { name, isActive, isDeleted } = req.body;
  const category = await Category.create({ name, isActive, isDeleted });

  successResponse(res, 201, "Category created successfully", category);
});

// =====================
// GET ALL CATEGORY
// =====================
exports.getAllCategories = catchAsync(async (req, res, next) => {
  const features = new APIFeatures(Category.find(), req.query).filter().sort();
  const categories = await features.query;

  successResponse(res, 200, "Categories loaded successfully", categories, {
    results: categories.length,
  });
});

// =====================
// GET CATEGORY BY ID
// =====================
exports.getCategory = catchAsync(async (req, res) => {
  const category = await Category.findById(req.params.id);

  successResponse(res, 200, "Category loaded successfully", category);
});

// =====================
// UPDATE CATEGORY
// =====================
exports.updateCategory = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { name, isDeleted, isActive } = req.body;
  const updatedData = { name, isDeleted, isActive };

  const category = await Category.findByIdAndUpdate(id, updatedData, {
    new: true,
    runValidators: true,
  });

  if (!category) return next(new AppError("Category not found", 404));

  successResponse(res, 200, "Category updated successfully", category);
});

// =====================
// SOFT DELETE CATEGORY
// =====================
exports.deleteCategory = catchAsync(async (req, res) => {
  const category = await Category.findByIdAndUpdate(
    req.params.id,
    { isDeleted: true },
    { new: true },
  );

  successResponse(res, 200, "Category deleted successfully", category);
});

// =====================
// RESTORE CATEGORY
// =====================
exports.restoreCategory = catchAsync(async (req, res) => {
  const category = await Category.findByIdAndUpdate(
    req.params.id,
    { isDeleted: false },
    { new: true },
  );

  successResponse(res, 200, "Category restored successfully", category);
});
