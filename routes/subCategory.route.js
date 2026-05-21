const express = require("express");
const {
  createSubCategory,
  getAllSubCategories,
  getSubCategory,
  updateSubCategory,
  deleteSubCategory,
  restoreSubCategory,
} = require("../controllers/subCategory.controller");

const { protect, restrictTo } = require("../middlewares/auth.middleware");

const router = express.Router();

// PUBLIC
router.get("/", getAllSubCategories);
router.get("/:id", getSubCategory);

// ADMIN
router.use(protect, restrictTo("admin"));

router.post("/", createSubCategory);
router.patch("/:id", updateSubCategory);
router.delete("/:id", deleteSubCategory);
router.patch("/:id/restore", restoreSubCategory);

module.exports = router;
