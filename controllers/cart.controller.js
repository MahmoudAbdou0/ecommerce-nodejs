const Cart = require("../models/cart.model");
const Product = require("../models/product.model");
const catchAsync = require("../utils/catchAsync.util");
const AppError = require("../utils/appError.util");
const { successResponse } = require("../utils/apiResponse.util");

// =====================
// ADD TO CART
// =====================
exports.addToCart = catchAsync(async (req, res, next) => {
  const userId = req.user._id;
  const { productId, quantity } = req.body;

  const product = await Product.findById(productId);
  if (!product) return next(new AppError("Product not found", 404));

  // 1. Get or create cart
  let cart = await Cart.findOne({ user: userId });

  if (!cart) {
    cart = await Cart.create({
      user: userId,
      items: [],
    });
  }

  // 2. Add item using method
  cart.addItem({
    product: productId,
    quantity,
    price: product.price,
  });

  await cart.save();

  successResponse(res, 201, "Product added successfully", cart);
});

// =====================
// GET USER CART
// =====================
exports.getMyCart = catchAsync(async (req, res, next) => {
  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart) return successResponse(res, 200, "Cart is empty", []);

  successResponse(res, 200, "Cart loaded successfully", cart);
});

// =====================
// UPDATE CART ITEM QUANTITY
// =====================
exports.updateCartItem = catchAsync(async (req, res, next) => {
  const itemId = req.params.id;
  const { quantity } = req.body;

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) return next(new AppError("Cart not found", 404));

  const item = cart.items.find((prod) => {
    const productId = prod.product._id?.toString() || prod.product.toString();

    return productId === itemId;
  });
  if (!item) return next(new AppError("Item not found", 404));

  //  update quantity only
  if (quantity !== undefined) {
    if (quantity < 1)
      return next(new AppError("Quantity must be at least 1", 400));

    item.quantity = quantity;
  }

  await cart.save();

  successResponse(res, 200, "Quantity updated successfully", cart);
});

// =====================
// ACCEPT NEW PRICE
// =====================
exports.acceptPriceChange = catchAsync(async (req, res, next) => {
  const itemId = req.params.id;

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) return next(new AppError("Cart not found", 404));

  const item = cart.items.find((prod) => {
    const productId = prod.product._id?.toString() || prod.product.toString();

    return productId === itemId;
  });
  if (!item) return next(new AppError("Item not found", 404));

  //  update price to latest product price
  item.price = item.product.price;

  await cart.save();

  successResponse(res, 200, "Price updated successfully", cart);
});

// =====================
// REMOVE ITEM
// =====================
exports.removeCartItem = catchAsync(async (req, res, next) => {
  const itemId = req.params.id;

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) return next(new AppError("Cart not found", 404));

  // Find item and remove it
  cart.items = cart.items.filter((item) => {
    const productId = item.product._id?.toString() || item.product.toString();

    return productId !== itemId;
  });

  await cart.save();

  successResponse(res, 204, "Item removed successfully", cart);
});

// =====================
// CLEAR CART
// =====================
exports.clearCart = catchAsync(async (req, res, next) => {
  const cart = await Cart.findOneAndDelete({ user: req.user._id });

  successResponse(res, 204, "Cart deleted successfully", cart);
});
