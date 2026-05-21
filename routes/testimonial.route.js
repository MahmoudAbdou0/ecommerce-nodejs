const express = require("express");
const router = express.Router();

const {
  getApprovedTestimonials,
  createTestimonial,
  getAllTestimonials,
  updateStatus,
  deleteTestimonial,
  restoreTestimonial,
  getMyTestimonial,
} = require("../controllers/testimonial.controller");
const { protect, restrictTo } = require("../middlewares/auth.middleware");

// =====================
// PUBLIC
// =====================
router.get("/approved", getApprovedTestimonials);

// =====================
// PROTECTED USER
// =====================
router.use(protect);

router.get("/my", restrictTo("user"), getMyTestimonial);
router.post("/", restrictTo("user"), createTestimonial);

// =====================
// ADMIN ONLY
// =====================
router.use(restrictTo("admin"));

router.get("/", getAllTestimonials);
router.patch("/:id/status", updateStatus);
router.delete("/:id", deleteTestimonial);
router.patch("/:id/restore", restoreTestimonial);

module.exports = router;
