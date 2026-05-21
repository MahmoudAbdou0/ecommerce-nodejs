const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const AppError = require("../utils/appError.util");
const transformMiddleware = require("../middlewares/mongoose/transform.middleware");

const normalizeMobile = (val) => {
  if (val.startsWith("+20")) {
    return "0" + val.slice(3);
  }
  if (val.startsWith("20")) {
    return "0" + val.slice(2);
  }
  return val;
};

const addressSchema = new mongoose.Schema({
  label: {
    type: String,
    enum: ["home", "work", "other"],
    default: "home",
  },
  street: String,
  city: String,
  country: {
    type: String,
    default: "Egypt",
  },
  isDefault: {
    type: Boolean,
    default: false,
  },
});

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please provide your name!"],
      trim: true,
      maxLength: [20, "User name must be less than or equal 20"],
      minLength: [3, "User name must be greater than or equal 3"],
    },
    mobile: {
      type: String,
      required: [true, "Please provide your mobile!"],
      unique: true,
      set: (val) => normalizeMobile(val),
      validate: {
        validator: function (val) {
          return /^01[0125][0-9]{8}$/.test(val);
        },
        message: "Please provide a valid Egyptian phone number",
      },
    },
    email: {
      type: String,
      unique: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please provide a valid email"],
    },
    gender: {
      type: String,
      enum: ["male", "female"],
      required: [true, "Please provide your gender!"],
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    addresses: {
      type: [addressSchema],
      default: [],
    },
    password: {
      type: String,
      required: [true, "Please provide a password"],
      maxLength: [20, "Password must be less than or equal 20"],
      minLength: [8, "Password must be greater than or equal 8"],
      select: false, // never show it in any response
    },
    passwordConfirm: {
      type: String,
      required: [true, "Please confirm your password"],
      validate: {
        validator: function (el) {
          return el === this.password;
        },
        message: "Password and ConfirmPassword must be equal!",
      },
      select: false,
    },
  },
  { timestamps: true },
);

// DELETE PASSWORD BEFORE SENDING RESPONSE TO FRONTEND:
transformMiddleware(userSchema, "password");

userSchema.pre("save", async function () {
  // Only run this function if password was actually modified
  if (!this.isModified("password")) return false;

  // Hash the password with cost of 12
  this.password = await bcrypt.hash(this.password, 12);

  // Delete  passwordConfirm field
  this.passwordConfirm = undefined;
});

userSchema.pre("save", function () {
  const defaults = this.addresses.filter((addr) => addr.isDefault);

  if (defaults.length > 1) {
    return next(new AppError("Only one default address allowed", 400));
  }

  if (this.addresses.length > 0 && defaults.length === 0) {
    this.addresses[0].isDefault = true;
  }
});

userSchema.methods.correctPassword = async function (inputPassword) {
  if (!this.password) return false;
  return await bcrypt.compare(inputPassword, this.password);
};

const User = mongoose.model("User", userSchema);

module.exports = User;
module.exports.addressSchema = addressSchema;
module.exports.normalizeMobile = normalizeMobile;
