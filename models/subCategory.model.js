const mongoose = require("mongoose");
const slugMiddleware = require("../middlewares/mongoose/slug.middleware");
const transformMiddleware = require("../middlewares/mongoose/transform.middleware");

const subCategorySchema = new mongoose.Schema(
  {
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Please provide categoryId!"],
    },
    name: {
      type: String,
      required: [true, "Please provide subCategory name!"],
      trim: true,
      unique: true,
      maxLength: [10, "SubCategory name must be less than or equal 10"],
      minLength: [3, "SubCategory name must be greater than or equal 3"],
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

slugMiddleware(subCategorySchema);
transformMiddleware(subCategorySchema);

// HANDLE DELETE SUBCATEGORY:
subCategorySchema.pre("findOneAndUpdate", async function () {
  const doc = await this.model.findOne(this.getQuery());
  if (!doc) return;

  const update = this.getUpdate();

  const Product = mongoose.model("Product");

  // SOFT DELETE PRODUCTS
  if (update.isDeleted === true) {
    await Product.updateMany({ subCategory: doc._id }, { isDeleted: true });
  }

  // RESTORE PRODUCTS
  if (update.isDeleted === false) {
    await Product.updateMany({ subCategory: doc._id }, { isDeleted: false });
  }
});

subCategorySchema.pre(/^find/, function () {
  this.populate({ path: "category", select: "name slug" });
});

subCategorySchema.index({ category: 1, isDeleted: 1 });

const SubCategory = mongoose.model("SubCategory", subCategorySchema);
module.exports = SubCategory;
