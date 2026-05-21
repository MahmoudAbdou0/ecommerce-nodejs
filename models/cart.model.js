const mongoose = require("mongoose");

const cartItemSchema = require("./cartItem.schema");
const transformMiddleware = require("../middlewares/mongoose/transform.middleware");

const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [true, "Please provide  userId!"],
    unique: true,
  },

  items: [cartItemSchema],

  totalCartPrice: {
    type: Number,
    default: 0,
  },
});

transformMiddleware(cartSchema);

cartSchema.pre("save", function () {
  this.totalCartPrice = this.items.reduce(
    (acc, item) => acc + item.totalPrice,
    0,
  );
});

cartSchema.pre(/^find/, function () {
  this.populate({
    path: "items.product",
    select: "price name image imageURL stock",
    options: { skipPopulate: true },
  });
});

// CHECK IF ITEM ALREADY EXIST:
cartSchema.methods.addItem = function (newItem) {
  const existingItem = this.items.find((item) => {
    const itemProductId =
      item.product._id?.toString() || item.product.toString();

    return itemProductId === newItem.product.toString();
  });

  if (existingItem) {
    existingItem.quantity += newItem.quantity;
  } else {
    this.items.push(newItem);
  }
};

const Cart = mongoose.model("Cart", cartSchema);
module.exports = Cart;
