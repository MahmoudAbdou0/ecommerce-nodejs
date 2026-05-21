const express = require("express");

const {
  addToCart,
  getMyCart,
  clearCart,
  updateCartItem,
  removeCartItem,
  acceptPriceChange,
} = require("../controllers/cart.controller");

const { protect, restrictTo } = require("../middlewares/auth.middleware");

const router = express.Router();

// All routes require login
router.use(protect, restrictTo("user"));

// =====================
// CART ROOT
// =====================
router.route("/").post(addToCart).get(getMyCart).delete(clearCart);

// =====================
// CART ITEMS
// =====================
router.route("/items/:id").patch(updateCartItem).delete(removeCartItem);

// =====================
// PRICE CHANGE ACTION
// =====================
router.patch("/items/:id/accept-price", acceptPriceChange);

module.exports = router;
