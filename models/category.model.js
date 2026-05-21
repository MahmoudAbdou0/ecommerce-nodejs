const mongoose = require("mongoose");
const slugMiddleware = require("../middlewares/mongoose/slug.middleware");
const transformMiddleware = require("../middlewares/mongoose/transform.middleware");

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please provide category name!"],
      trim: true,
      unique: true,
      maxLength: [20, "Category name must be less than or equal 20"],
      minLength: [3, "Category name must be greater than or equal 3"],
    },
    slug: {
      type: String,
      lowercase: true,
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

slugMiddleware(categorySchema);
transformMiddleware(categorySchema);

// HANDLE DELETE CATEGORY:
categorySchema.pre("findOneAndUpdate", async function () {
  const doc = await this.model.findOne(this.getQuery());
  if (!doc) return;

  const update = this.getUpdate();

  const SubCategory = mongoose.model("SubCategory");
  const Product = mongoose.model("Product");

  // SOFT DELETE SUBCATEGORY & PRODUCTS
  if (update.isDeleted === true) {
    await SubCategory.updateMany({ category: doc._id }, { isDeleted: true });

    await Product.updateMany({ category: doc._id }, { isDeleted: true });
  }

  //  RESTORE SUBCATEGORY & PRODUCTS
  if (update.isDeleted === false) {
    await SubCategory.updateMany({ category: doc._id }, { isDeleted: false });

    await Product.updateMany({ category: doc._id }, { isDeleted: false });
  }
});

categorySchema.index({ name: 1, isDeleted: 1 });

const Category = mongoose.model("Category", categorySchema);
module.exports = Category;
