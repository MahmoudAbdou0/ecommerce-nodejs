const express = require("express");
const router = express.Router();

const {
  getMe,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
  getAllUsers,
  getUser,
  updateUser,
} = require("../controllers/user.controller");
const { protect, restrictTo } = require("../middlewares/auth.middleware");

router.use(protect);

// =====================
// USER ONLY
// =====================
router.get("/me", restrictTo("user"), getMe);
router.post("/me/addresses", restrictTo("user"), addAddress);
router.patch("/me/addresses/:addressId", restrictTo("user"), updateAddress);
router.delete("/me/addresses/:addressId", restrictTo("user"), deleteAddress);
router.patch("/me/addresses/:addressId/default", restrictTo("user"), setDefaultAddress);

// =====================
// ADMIN ONLY
// =====================
router.use(restrictTo("admin"));

router.get("/", getAllUsers);
router.get("/:id", getUser);
router.patch("/:id", updateUser);

module.exports = router;
