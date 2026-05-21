const express = require("express");
const path = require("path");
const morgan = require("morgan");

const corsMiddleware = require("./middlewares/cors.middleware");
const AppError = require("./utils/appError.util");
const globalErrorHandler = require("./middlewares/errorHandler.middleware");

const app = express();

// 1) MIDDLEWARES
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}
app.use(express.json());
app.use(corsMiddleware);
app.use("/api/files", express.static(path.join(__dirname, "uploads")));

// 2) ROUTES
app.use("/api/v1/users", require("./routes/user.route"));
app.use("/api/v1/auth", require("./routes/auth.route"));
app.use("/api/v1/categories", require("./routes/category.route"));
app.use("/api/v1/subcategories", require("./routes/subCategory.route"));
app.use("/api/v1/products", require("./routes/product.route"));
app.use("/api/v1/cart", require("./routes/cart.route"));
app.use("/api/v1/orders", require("./routes/order.route"));
app.use("/api/v1/testimonials", require("./routes/testimonial.route"));

// 3) UNHANDLED ROUTE:
app.use((req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server`, 404));
});

// 4) GLOBAL ERROR HANDLING:
app.use(globalErrorHandler);

module.exports = app;
