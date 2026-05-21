const mongoose = require("mongoose");
const transformMiddleware = require("../middlewares/mongoose/transform.middleware");
const { addressSchema, normalizeMobile } = require("./user.model");

const orderProductSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    name: { type: String, required: true },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    totalPrice: {
      type: Number,
      min: 0,
    },
    imageURL: String,
  },
  { _id: false },
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: String,
    changedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      unique: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    address: {
      type: addressSchema,
      required: true,
    },

    mobile: {
      type: String,
      required: [true, "Please provide your mobile!"],
      set: (val) => normalizeMobile(val),
      validate: {
        validator: function (val) {
          return /^01[0125][0-9]{8}$/.test(val);
        },
        message: "Please provide a valid Egyptian phone number",
      },
    },

    totalOrderPrice: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      enum: [
        "pending",
        "preparing",
        "shipped",
        "canceledByUser",
        "canceledByAdmin",
        "received",
        "refused", // client not received order
      ],
      default: "pending",
    },

    statusHistory: [statusHistorySchema],

    cancelReason: String,

    products: {
      type: [orderProductSchema],
      validate: [
        (val) => val.length > 0,
        "Order must have at least one product",
      ],
    },

    refundRequested: {
      type: Boolean,
      default: false,
    },

    refundStatus: {
      type: String,
      enum: ["none", "pending", "approved", "rejected"],
      default: "none",
    },

    refundReason: String,

    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

transformMiddleware(orderSchema);

//  generate order number + calculate totals
orderSchema.pre("save", function () {
  // order number
  if (!this.orderNumber) {
    this.orderNumber = "ORD-" + Date.now();
  }

  // calculate totals only if products changed
  if (this.isModified("products")) {
    this.totalOrderPrice = this.products.reduce((acc, item) => {
      return acc + item.price * item.quantity;
    }, 0);

    this.products.forEach((p) => {
      p.totalPrice = p.price * p.quantity;
    });
  }

  // add first status history
  if (this.isNew) {
    this.statusHistory = this.statusHistory || [];
    this.statusHistory.push({
      status: this.status,
      changedAt: new Date(),
    });
  }

  if (this.isModified("status") && !this.isNew) {
    this.statusHistory = this.statusHistory || [];
    this.statusHistory.push({
      status: this.status,
      changedAt: new Date(),
    });
  }
});

const Order = mongoose.model("Order", orderSchema);
module.exports = Order;
