const mongoose = require("mongoose");
const transformMiddleware = require("../middlewares/mongoose/transform.middleware");

const testimonialSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Please provide userId"],
    },
    comment: {
      type: String,
      required: [true, "Please provide testimonial comment!"],
      trim: true,
      maxLength: [300, "Testimonial comment must be less than or equal 300"],
      minLength: [3, "Testimonial comment must be greater than or equal 3"],
    },
    stars: {
      type: Number,
      required: [true, "Please provide testimonial stars"],
      default: 5,
      min: 1,
      max: 5,
    },
    status: {
      type: String,
      default: "pending",
      enum: ["pending", "approved", "refused", "viewed"],
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

transformMiddleware(testimonialSchema);

testimonialSchema.pre(/^find/, function () {
  this.populate("user", "name email");
});

testimonialSchema.index({ status: 1, isDeleted: 1 });

const Testimonial = mongoose.model("Testimonial", testimonialSchema);
module.exports = Testimonial;
