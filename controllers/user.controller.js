const mongoose = require("mongoose");

const User = require("../models/user.model");
const catchAsync = require("../utils/catchAsync.util");
const AppError = require("../utils/appError.util");
const APIFeatures = require("../utils/apiFeatures.util");
const { successResponse } = require("../utils/apiResponse.util");

const VALID_LABELS = ["home", "work", "other"];

const validateAddressInput = (body, { partial = false } = {}) => {
  const errors = [];
  const result = {};

  if (!partial || body.label !== undefined) {
    const label = (body.label || "home").toLowerCase();
    if (!VALID_LABELS.includes(label)) {
      errors.push("Invalid address label");
    } else {
      result.label = label;
    }
  }

  if (!partial || body.street !== undefined) {
    const street = body.street?.trim();
    if (!street || street.length < 8) {
      errors.push("Street is required (minimum 8 characters)");
    } else {
      result.street = street;
    }
  }

  if (!partial || body.city !== undefined) {
    const city = body.city?.trim();
    if (!city || city.length < 3) {
      errors.push("City is required (minimum 3 characters)");
    } else {
      result.city = city;
    }
  }

  if (body.country !== undefined) {
    result.country = body.country?.trim() || "Egypt";
  } else if (!partial) {
    result.country = "Egypt";
  }

  if (body.isDefault !== undefined) {
    result.isDefault = Boolean(body.isDefault);
  }

  if (errors.length) {
    throw new AppError(errors.join(". "), 400);
  }

  return result;
};

const findAddressById = (user, addressId) => {
  if (!mongoose.Types.ObjectId.isValid(addressId)) {
    return null;
  }
  return user.addresses.id(addressId);
};

const syncUserResponse = (res, statusCode, message, user) => {
  successResponse(res, statusCode, message, { user });
};

// =====================
// GET CURRENT USER
// =====================
exports.getMe = catchAsync(async (req, res) => {
  syncUserResponse(res, 200, "Profile loaded successfully", req.user);
});

// =====================
// ADD ADDRESS
// =====================
exports.addAddress = catchAsync(async (req, res, next) => {
  const data = validateAddressInput(req.body);
  const user = req.user;

  if (user.addresses.length === 0) {
    data.isDefault = true;
  } else if (data.isDefault) {
    user.addresses.forEach((addr) => {
      addr.isDefault = false;
    });
  }

  user.addresses.push(data);
  await user.save();

  syncUserResponse(res, 201, "Address added successfully", user);
});

// =====================
// UPDATE ADDRESS
// =====================
exports.updateAddress = catchAsync(async (req, res, next) => {
  const address = findAddressById(req.user, req.params.addressId);

  if (!address) {
    return next(new AppError("Address not found", 404));
  }

  const data = validateAddressInput(req.body, { partial: true });

  if (data.label !== undefined) address.label = data.label;
  if (data.street !== undefined) address.street = data.street;
  if (data.city !== undefined) address.city = data.city;
  if (data.country !== undefined) address.country = data.country;

  if (data.isDefault) {
    req.user.addresses.forEach((addr) => {
      addr.isDefault = addr._id.equals(address._id);
    });
  } else if (data.isDefault === false && address.isDefault) {
    return next(
      new AppError(
        "Cannot unset default directly. Set another address as default first.",
        400,
      ),
    );
  }

  await req.user.save();

  syncUserResponse(res, 200, "Address updated successfully", req.user);
});

// =====================
// DELETE ADDRESS
// =====================
exports.deleteAddress = catchAsync(async (req, res, next) => {
  const address = findAddressById(req.user, req.params.addressId);

  if (!address) {
    return next(new AppError("Address not found", 404));
  }

  const wasDefault = address.isDefault;
  address.deleteOne();

  if (wasDefault && req.user.addresses.length > 0) {
    req.user.addresses[0].isDefault = true;
  }

  await req.user.save();

  syncUserResponse(res, 200, "Address deleted successfully", req.user);
});

// =====================
// SET DEFAULT ADDRESS
// =====================
exports.setDefaultAddress = catchAsync(async (req, res, next) => {
  const address = findAddressById(req.user, req.params.addressId);

  if (!address) {
    return next(new AppError("Address not found", 404));
  }

  req.user.addresses.forEach((addr) => {
    addr.isDefault = addr._id.equals(address._id);
  });

  await req.user.save();

  syncUserResponse(res, 200, "Default address updated successfully", req.user);
});

// =====================
// ADMIN: GET ALL USERS
// =====================
exports.getAllUsers = catchAsync(async (req, res) => {
  if (req.query.isActive !== undefined) {
    req.query.isActive = req.query.isActive === "true" || req.query.isActive === true;
  }

  let query = User.find();

  if (req.query.keyword) {
    const keyword = req.query.keyword;
    query = query.find({
      $or: [
        { name: { $regex: keyword, $options: "i" } },
        { email: { $regex: keyword, $options: "i" } },
        { mobile: { $regex: keyword, $options: "i" } },
      ],
    });
  }

  const features = new APIFeatures(query, req.query).filter().sort();

  await features.paginate(User);
  const users = await features.query;

  successResponse(res, 200, "Users loaded successfully", users, {
    meta: { pagination: features.pagination, results: users.length },
  });
});

// =====================
// ADMIN: GET USER BY ID
// =====================
exports.getUser = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) return next(new AppError("User not found", 404));

  successResponse(res, 200, "User loaded successfully", user);
});

// =====================
// ADMIN: UPDATE USER
// =====================
exports.updateUser = catchAsync(async (req, res, next) => {
  const { name, email, mobile, gender, role, isActive } = req.body;
  const userId = req.params.id;

  if (userId === req.user._id.toString()) {
    if (role !== undefined && role !== req.user.role) {
      return next(new AppError("You cannot change your own role", 400));
    }
    if (isActive === false) {
      return next(new AppError("You cannot deactivate your own account", 400));
    }
  }

  const updatedData = {};
  if (name !== undefined) updatedData.name = name;
  if (email !== undefined) updatedData.email = email;
  if (mobile !== undefined) updatedData.mobile = mobile;
  if (gender !== undefined) updatedData.gender = gender;
  if (role !== undefined) updatedData.role = role;
  if (isActive !== undefined) updatedData.isActive = isActive;

  const user = await User.findByIdAndUpdate(userId, updatedData, {
    new: true,
    runValidators: true,
  });

  if (!user) return next(new AppError("User not found", 404));

  successResponse(res, 200, "User updated successfully", user);
});
