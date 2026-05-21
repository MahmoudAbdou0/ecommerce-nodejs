const mongoose = require("mongoose");
const transformMiddleware = require("../middlewares/mongoose/transform.middleware");

const cartItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: [true, "Please provide productId!"],
    },

    quantity: {
      type: Number,
      required: [true, "Please provide product quantity"],
      min: 1,
      default: 1,
    },

    price: {
      type: Number,
      required: [true, "Please provide product price"],
    },

    totalPrice: Number,
  },
  { _id: false },
);

transformMiddleware(cartItemSchema);

cartItemSchema.virtual("isPriceChanged").get(function () {
  return this.product?.price ? this.price !== this.product.price : false;
});

// Auto-calc totalPrice
cartItemSchema.pre("save", function () {
  this.totalPrice = this.price * this.quantity;
});

module.exports = cartItemSchema;
