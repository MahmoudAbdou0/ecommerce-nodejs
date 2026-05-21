const slugify = require("slugify");

module.exports = function (schema, fieldName = "name") {
  // For save
  schema.pre("save", function () {
    if (this.isModified(fieldName)) {
      this.slug = slugify(this[fieldName], { lower: true });
    }
  });

  // For update
  schema.pre("findOneAndUpdate", function () {
    const update = this.getUpdate();

    if (update[fieldName]) {
      update.slug = slugify(update[fieldName], { lower: true });
    }
  });
};
