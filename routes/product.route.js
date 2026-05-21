const express = require("express");
const {
  createProduct,
  getAllProducts,
  getProduct,
  updateProduct,
  deleteProduct,
  restoreProduct,
  getNewArrivals,
  getBestSellers,
} = require("../controllers/product.controller");

const { protect, restrictTo } = require("../middlewares/auth.middleware");
const { upload } = require("../middlewares/upload.middleware");

const router = express.Router();

// PUBLIC
router.get("/", getAllProducts);

router.get("/new-arrivals", getNewArrivals);
router.get("/best-sellers", getBestSellers);

router.get("/:id", getProduct);

// ADMIN
router.use(protect, restrictTo("admin"));

router.post("/", upload.single("image"), createProduct);
router.patch("/:id", upload.single("image"), updateProduct);
router.delete("/:id", deleteProduct);
router.patch("/:id/restore", restoreProduct);

module.exports = router;
