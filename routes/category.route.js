const express = require("express");
const {
  createCategory,
  getAllCategories,
  getCategory,
  updateCategory,
  deleteCategory,
  restoreCategory,
} = require("../controllers/category.controller");

const { protect, restrictTo } = require("../middlewares/auth.middleware");

const router = express.Router();

// PUBLIC
router.get("/", getAllCategories);
router.get("/:id", getCategory);

// ADMIN
router.use(protect, restrictTo("admin"));

router.post("/", createCategory);
router.patch("/:id", updateCategory);
router.delete("/:id", deleteCategory);
router.patch("/:id/restore", restoreCategory);

module.exports = router;
