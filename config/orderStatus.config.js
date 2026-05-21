module.exports = {
  pending: ["preparing", "canceledByAdmin", "canceledByUser"],
  preparing: ["shipped", "canceledByAdmin", "canceledByUser"],
  shipped: ["received", "refused"],
  received: [],
  refused: [],
  canceledByUser: [],
  canceledByAdmin: [],
};
