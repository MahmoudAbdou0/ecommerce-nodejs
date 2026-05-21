const mongoose = require("mongoose");
const slugMiddleware = require("../middlewares/mongoose/slug.middleware");
const transformMiddleware = require("../middlewares/mongoose/transform.middleware");

const productSchema = new mongoose.Schema(
  {
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Please provide categoryId!"],
    },
    subCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SubCategory",
      required: [true, "Please provide subCategoryId!"],
    },
    name: {
      type: String,
      required: [true, "Please provide product name!"],
      trim: true,
      maxLength: [20, "Product name must be less than or equal 20"],
      minLength: [3, "Product name must be greater than or equal 3"],
    },
    description: {
      type: String,
      required: [true, "Please provide product description!"],
      trim: true,
      maxLength: [150, "Product description must be less than or equal 150"],
      minLength: [10, "Product description must be greater than or equal 10"],
    },
    slug: {
      type: String,
      lowercase: true,
    },
    price: {
      type: Number,
      required: [true, "Please provide product price"],
      min: [0, "Product price must greater than or equal 0"],
    },
    image: {
      type: String,
      required: [true, "Please provide product image"],
    },
    stock: {
      type: Number,
      required: [true, "Please provide your stock"],
    },
    sold: {
      type: Number,
      default: 0,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

slugMiddleware(productSchema);
transformMiddleware(productSchema);

productSchema.virtual("imageURL").get(function () {
  if (!this.image) return null;
  return `${process.env.BASE_URL}/api/files/${this.image}`;
});

productSchema.pre(/^find/, function () {
  // Only populate if NOT disabled
  if (!this.getOptions().skipPopulate) {
    this.populate([
      { path: "category", select: "name slug" },
      { path: "subCategory", select: "name slug" },
    ]);
  }
});

productSchema.index({ category: 1, subCategory: 1 });
productSchema.index({ price: 1 });
productSchema.index({ isDeleted: 1, isActive: 1 });

const Product = mongoose.model("Product", productSchema);
module.exports = Product;
