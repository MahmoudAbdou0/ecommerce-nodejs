const Product = require("../models/product.model");
const catchAsync = require("../utils/catchAsync.util");
const APIFeatures = require("../utils/apiFeatures.util");
const AppError = require("../utils/appError.util");
const cache = require("../utils/memoryCache.util");
const cacheKeys = require("../config/cacheKeys.config");
const { successResponse } = require("../utils/apiResponse.util");

// =====================
// CREATE PRODUCT
// =====================
exports.createProduct = catchAsync(async (req, res) => {
  const {
    categoryId,
    subCategoryId,
    name,
    description,
    price,
    stock,
    isActive,
    isDeleted,
  } = req.body;

  const image = req.file.filename;

  const product = await Product.create({
    category: categoryId,
    subCategory: subCategoryId,
    name,
    description,
    price,
    stock,
    isActive,
    isDeleted,
    image,
  });

  // DELETE CACHED DATA:
  cache.del(cacheKeys.newArrivals);
  cache.del(cacheKeys.bestSellers);

  successResponse(res, 201, "Product created successfully", product);
});

// =====================
// GET ALL PRODUCTS (WITH FILTERS)
// =====================
exports.getAllProducts = catchAsync(async (req, res) => {
  const features = new APIFeatures(Product.find(), req.query)
    .filter()
    .search()
    .sort();

  await features.paginate(Product);

  const products = await features.query;

  successResponse(res, 200, "Products loaded successfully", products, {
    meta: {
      pagination: features.pagination,
      results: products.length,
    },
  });
});

// =====================
// GET PRODUCTS BY ID
// =====================
exports.getProduct = catchAsync(async (req, res) => {
  const product = await Product.findById(req.params.id);

  successResponse(res, 200, "Product loaded successfully", product);
});

// =====================
// UPDATE PRODUCT
// =====================
exports.updateProduct = catchAsync(async (req, res, next) => {
  const {
    categoryId,
    subCategoryId,
    name,
    description,
    price,
    stock,
    isActive,
    isDeleted,
  } = req.body;

  const image = req.file?.filename;
  const updatedData = {
    category: categoryId,
    subCategory: subCategoryId,
    name,
    description,
    price,
    stock,
    isActive,
    isDeleted,
  };
  if (image) updatedData.image = image;

  const product = await Product.findByIdAndUpdate(req.params.id, updatedData, {
    new: true,
    runValidators: true,
  });

  if (!product) return next(new AppError("Product not found", 404));

  // DELETE CACHED DATA:
  cache.del(cacheKeys.newArrivals);
  cache.del(cacheKeys.bestSellers);

  successResponse(res, 200, "Product updated successfully", product);
});

// =====================
// SOFT DELETE PRODUCT
// =====================
exports.deleteProduct = catchAsync(async (req, res) => {
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    {
      isDeleted: true,
    },
    { new: true },
  );

  // DELETE CACHED DATA:
  cache.del(cacheKeys.newArrivals);
  cache.del(cacheKeys.bestSellers);

  successResponse(res, 200, "Product deleted successfully", product);
});

// =====================
// RESTORE PRODUCT
// =====================
exports.restoreProduct = catchAsync(async (req, res) => {
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    {
      isDeleted: false,
    },
    { new: true },
  );

  // DELETE CACHED DATA:
  cache.del(cacheKeys.newArrivals);
  cache.del(cacheKeys.bestSellers);

  successResponse(res, 200, "Product restored successfully", product);
});

// =====================
// NEW ARRIVAL PRODUCTS
// =====================
exports.getNewArrivals = catchAsync(async (req, res) => {
  const cached = cache.get(cacheKeys.newArrivals);
  if (cached)
    return successResponse(
      res,
      200,
      "Cached new arrivals loaded successfully",
      cached,
    );

  const newArrivals = await Product.find().sort("-_id").limit(5);

  // TO AVOID POPULATED ERROR: USE JSON.pars(JSON.stringify(nestedObj))
  cache.set(cacheKeys.newArrivals, JSON.parse(JSON.stringify(newArrivals)));

  successResponse(res, 200, "New Arrivals loaded successfully", newArrivals);
});

// =====================
// BEST SELLERS PRODUCTS
// =====================
exports.getBestSellers = catchAsync(async (req, res) => {
  const cached = cache.get(cacheKeys.bestSellers);

  if (cached) {
    return successResponse(
      res,
      200,
      "Cached best sellers loaded successfully",
      cached,
    );
  }

  const bestSellers = await Product.find({ sold: { $gt: 0 } })
    .sort("-sold")
    .limit(5);

  cache.set(cacheKeys.bestSellers, JSON.parse(JSON.stringify(bestSellers)));

  successResponse(res, 200, "Best Sellers loaded successfully", bestSellers);
});
