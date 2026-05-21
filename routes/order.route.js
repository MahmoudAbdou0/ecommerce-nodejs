const express = require("express");
const router = express.Router();

const {
  createOrder,
  getMyOrders,
  getMyOrder,
  cancelOrder,
  requestRefund,
  getAllOrders,
  updateOrderStatus,
  handleRefund,
  deleteOrder,
  restoreOrder,
} = require("../controllers/order.controller");
const { protect, restrictTo } = require("../middlewares/auth.middleware");

// =====================
// PROTECTED USER
// =====================
router.use(protect);

router.post("/", restrictTo("user"), createOrder);
router.get("/my-orders", restrictTo("user"), getMyOrders);
router.get("/:id", restrictTo("user"), getMyOrder);
router.patch("/:id/cancel", restrictTo("user"), cancelOrder);
router.patch("/:id/refund", restrictTo("user"), requestRefund);

// =====================
// ADMIN ONLY
// =====================
router.use(restrictTo("admin"));

router.get("/", getAllOrders);
router.patch("/:id/status", updateOrderStatus);
router.patch("/:id/refund/status", handleRefund);
router.delete("/:id", deleteOrder);
router.patch("/:id", restoreOrder);

module.exports = router;
