const SubCategory = require("../models/subCategory.model");
const catchAsync = require("../utils/catchAsync.util");
const APIFeatures = require("../utils/apiFeatures.util");
const AppError = require("../utils/appError.util");
const { successResponse } = require("../utils/apiResponse.util");

// =====================
// CREATE SUBCATEGORY
// =====================
exports.createSubCategory = catchAsync(async (req, res) => {
  const { categoryId, name, isActive, isDeleted } = req.body;
  const subCategory = await SubCategory.create({
    category: categoryId,
    name,
    isActive,
    isDeleted,
  });

  successResponse(res, 201, "SubCategory created successfully", subCategory);
});

// =====================
// GET ALL SUBCATEGORIES
// =====================
exports.getAllSubCategories = catchAsync(async (req, res) => {
  const features = new APIFeatures(SubCategory.find(), req.query)
    .filter()
    .sort();

  const subCategories = await features.query;

  successResponse(
    res,
    200,
    "SubCategories loaded successfully",
    subCategories,
    {
      results: subCategories.length,
    },
  );
});

// =====================
// GET SUBCATEGORY BY ID
// =====================
exports.getSubCategory = catchAsync(async (req, res) => {
  const subCategory = await SubCategory.findById(req.params.id);

  successResponse(res, 200, "SubCategory loaded successfully", subCategory);
});

// =====================
// UPDATE SUBCATEGORY
// =====================
exports.updateSubCategory = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { categoryId, name, isDeleted, isActive } = req.body;
  const updatedData = { category: categoryId, name, isDeleted, isActive };

  const subCategory = await SubCategory.findByIdAndUpdate(id, updatedData, {
    new: true,
    runValidators: true,
  });

  if (!subCategory) return next(new AppError("subCategory not found", 404));

  successResponse(res, 200, "SubCategory updated successfully", subCategory);
});

// =====================
// DELETE SUBCATEGORY
// =====================
exports.deleteSubCategory = catchAsync(async (req, res) => {
  const subCategory = await SubCategory.findByIdAndUpdate(
    req.params.id,
    { isDeleted: true },
    { new: true },
  );

  successResponse(res, 200, "SubCategory deleted successfully", subCategory);
});

// =====================
// RESTORE SUBCATEGORY
// =====================
exports.restoreSubCategory = catchAsync(async (req, res) => {
  const subCategory = await SubCategory.findByIdAndUpdate(
    req.params.id,
    { isDeleted: false },
    { new: true },
  );

  successResponse(res, 200, "SubCategory restored successfully", subCategory);
});
