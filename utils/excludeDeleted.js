function excludeDeleted() {
  this.find({ isDeleted: { $ne: true } });
}

module.exports = { excludeDeleted };
