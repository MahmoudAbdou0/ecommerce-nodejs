const Order = require("../models/order.model");
const Cart = require("../models/cart.model");
const Product = require("../models/product.model");

const catchAsync = require("../utils/catchAsync.util");
const AppError = require("../utils/appError.util");
const APIFeatures = require("../utils/apiFeatures.util");
const cache = require("../utils/memoryCache.util");
const allowedTransitions = require("../config/orderStatus.config");
const cacheKeys = require("../config/cacheKeys.config");
const { successResponse } = require("../utils/apiResponse.util");

// =====================
// CREATE ORDER (FROM CART)
// =====================
exports.createOrder = catchAsync(async (req, res, next) => {
  const userId = req.user._id;

  // GET PRODUCTS FROM CART:
  const cart = await Cart.findOne({ user: userId });
  const items = cart?.items;

  if (!items?.length) {
    return next(new AppError("Cart is empty", 400));
  }

  //  BUILD ORDER PRODUCTS SNAPSHOT:
  const products = items.map((item) => ({
    productId: item.product._id,
    name: item.product.name,
    price: item.product.price,
    imageURL: item.product.imageURL,
    stock: item.product.stock,
    quantity: item.quantity,
  }));

  // CHECK IF PRODUCT(S) OUT OF STOCK:
  const failedProducts = products.filter((p) => p.stock < p.quantity);

  if (failedProducts.length) {
    const names = failedProducts.map((p) => p.name).join(", ");

    return next(new AppError(`Out of stock for: ${names}`, 400));
  }

  // CREATE ORDER SUCCESSFULLY:
  const order = await Order.create({
    user: userId,
    address: req.body.address,
    mobile: req.body.mobile,
    products,
  });

  // UPDATE STOCK & SOLD VALUES:
  const bulkOps = products.map((prod) => ({
    updateOne: {
      filter: { _id: prod.productId },
      update: {
        $inc: {
          stock: -prod.quantity,
          sold: prod.quantity,
        },
      },
    },
  }));

  await Product.bulkWrite(bulkOps);

  // CLEAR CART AFTER CREATE ORDER:
  await Cart.findOneAndDelete({ user: userId });

  // DELETE CACHED DATA:
  cache.del(cacheKeys.bestSellers);

  successResponse(res, 201, "Order created successfully", order);
});

// =====================
// GET MY ORDERS
// =====================
exports.getMyOrders = catchAsync(async (req, res, next) => {
  const orders = await Order.find({ user: req.user._id });

  successResponse(res, 200, "Orders loaded successfully", orders, {
    results: orders.length,
  });
});

// =====================
// GET SINGLE ORDER (USER)
// =====================
exports.getMyOrder = catchAsync(async (req, res, next) => {
  const order = await Order.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!order) return next(new AppError("Order not found", 404));

  successResponse(res, 200, "Order loaded successfully", order);
});

// =====================
// CANCEL ORDER (USER)
// =====================
exports.cancelOrder = catchAsync(async (req, res, next) => {
  const order = await Order.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!order) return next(new AppError("Order not found", 404));

  // ALLOWED STATUS FOR CANCELING:
  const allowedStatus = ["pending", "preparing"];

  if (!allowedStatus.includes(order.status)) {
    return next(new AppError("Cannot cancel this order", 400));
  }

  // CANCEL ORDER SUCCESSFULLY:
  order.status = "canceledByUser";
  await order.save();

  // UPDATE STOCK & SOLD VALUES:
  const products = order.products;

  const bulkOps = products.map((prod) => ({
    updateOne: {
      filter: { _id: prod.productId },
      update: {
        $inc: {
          stock: prod.quantity,
          sold: -prod.quantity,
        },
      },
    },
  }));

  await Product.bulkWrite(bulkOps);

  // DELETE CACHED DATA:
  cache.del(cacheKeys.bestSellers);

  // SUCCESS RESPONSE:
  successResponse(res, 200, "Order canceled successfully", order);
});

// =====================
// REQUEST REFUND (USER)
// =====================
exports.requestRefund = catchAsync(async (req, res, next) => {
  const { reason } = req.body;

  const order = await Order.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!order) return next(new AppError("Order not found", 404));

  if (order.status !== "received") {
    return next(new AppError("Refund only after delivery", 400));
  }

  if (order.refundRequested) {
    return next(new AppError("Refund already requested for this order", 400));
  }

  if (!reason || String(reason).trim().length < 20) {
    return next(
      new AppError("Please provide a refund reason (at least 20 characters)", 400),
    );
  }

  order.refundRequested = true;
  order.refundStatus = "pending";
  order.refundReason = String(reason).trim();

  await order.save();

  successResponse(res, 200, "Request refund created successfully", order);
});

// =====================
// ADMIN: GET ALL ORDERS
// =====================
exports.getAllOrders = catchAsync(async (req, res, next) => {
  const features = new APIFeatures(
    Order.find().populate("user", "name email"),
    req.query,
  )
    .filter()
    .sort();

  await features.paginate(Order);
  const orders = await features.query;

  successResponse(res, 200, "Orders loaded successfully", orders, {
    meta: { pagination: features.pagination, results: orders.length },
  });
});

// =====================
// ADMIN: UPDATE STATUS
// =====================
exports.updateOrderStatus = catchAsync(async (req, res, next) => {
  const { status: newStatus } = req.body;

  const order = await Order.findById(req.params.id);

  if (!order) return next(new AppError("Order not found", 404));

  const currentStatus = order.status;
  if (!allowedTransitions[currentStatus].includes(newStatus))
    return next(
      new AppError(
        `Cannot update status from ${currentStatus} to ${newStatus}`,
        400,
      ),
    );

  order.status = newStatus;
  await order.save();

  successResponse(res, 200, "Order status updated successfully", order);
});

// =====================
// ADMIN: HANDLE REFUND
// =====================
exports.handleRefund = catchAsync(async (req, res, next) => {
  const { status } = req.body;

  if (!["approved", "rejected"].includes(status)) {
    return next(new AppError("Status must be approved or rejected", 400));
  }

  const order = await Order.findById(req.params.id);

  if (!order) return next(new AppError("Order not found", 404));

  if (!order.refundRequested || order.refundStatus !== "pending")
    return next(new AppError("Cannot refund this order", 400));

  order.refundStatus = status;

  await order.save();

  // UPDATE STOCK & SOLD VALUES (IF STATUS APPROVED):
  if (status === "approved") {
    const products = order.products;

    const bulkOps = products.map((prod) => ({
      updateOne: {
        filter: { _id: prod.productId },
        update: {
          $inc: {
            stock: prod.quantity,
            sold: -prod.quantity,
          },
        },
      },
    }));

    await Product.bulkWrite(bulkOps);

    // DELETE CACHED DATA:
    cache.del(cacheKeys.bestSellers);
  }

  // SUCCESS RESPONSE:
  successResponse(res, 200, "Refund status updated successfully", order);
});

// =====================
// ADMIN: DELETE ORDER (SOFT)
// =====================
exports.deleteOrder = catchAsync(async (req, res, next) => {
  const order = await Order.findOneAndUpdate(
    { _id: req.params.id },
    { isDeleted: true },
    { new: true },
  );

  if (!order) return next(new AppError("Order not found", 404));

  successResponse(res, 200, "Order deleted successfully", order);
});

// =====================
// ADMIN: RESTORE ORDER
// =====================
exports.restoreOrder = catchAsync(async (req, res, next) => {
  const order = await Order.findOneAndUpdate(
    { _id: req.params.id },
    { isDeleted: false },
    { new: true },
  );

  if (!order) return next(new AppError("Order not found", 404));

  successResponse(res, 200, "Order restored successfully", order);
});
