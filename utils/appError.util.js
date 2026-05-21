class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = statusCode.toString().startsWith("4") ? "fail" : "error";

    // refer to this error come from our app not from something else (like server)
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor); // show error on terminal
  }
}

module.exports = AppError;
