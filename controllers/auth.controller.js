const jwt = require("jsonwebtoken");

const User = require("../models/user.model");
const catchAsync = require("../utils/catchAsync.util");
const AppError = require("../utils/appError.util");
const { successResponse } = require("../utils/apiResponse.util");

// =====================
// JWT TOKEN
// =====================
const signToken = (user) => {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

// =====================
// SIGNUP
// =====================
exports.signup = (role) =>
  catchAsync(async (req, res, next) => {
    const { name, mobile, email, gender, password, passwordConfirm } = req.body;
    const newUser = await User.create({
      name,
      mobile,
      email,
      gender,
      password,
      passwordConfirm,
      role,
    });

    const token = signToken(newUser);
    const msg = (role === "user" ? "User" : "Admin") + " created successfully";

    successResponse(res, 201, msg, { user: newUser, token });
  });

// =====================
// LOGIN (mobile + password)
// =====================
exports.login = catchAsync(async (req, res, next) => {
  const { mobile, password } = req.body;

  // 1) Validate input
  if (!mobile || !password) {
    return next(new AppError("Please provide mobile number and password", 400));
  }

  // 2) Find user by mobile (important: password is select:false)
  const user = await User.findOne({ mobile }).select("+password");

  // 3) Validate credentials
  if (!user || !(await user.correctPassword(password))) {
    return next(new AppError("Incorrect mobile number or password", 401));
  }

  // 4) Generate token
  const token = signToken(user);
  const msg = (user.role === "user" ? "User" : "Admin") + " login successfully";

  successResponse(res, 200, msg, { user, token });
});
