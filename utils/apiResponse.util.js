exports.successResponse = (
  res,
  statusCode = 200,
  message = "Success",
  data = null,
  options = {},
) => {
  return res.status(statusCode).json({
    status: "success",
    message,
    data,
    ...options,
  });
};

// Not Use On This Project:

// exports.errorResponse = (
//   res,
//   message = "Error",
//   errors = null,
//   statusCode = 500,
// ) => {
//   return res.status(statusCode).json({
//     success: false,
//     message,
//     data: null,
//     errors,
//   });
// };
