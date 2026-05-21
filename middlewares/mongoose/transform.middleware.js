module.exports = (schema, ...hideFields) => {
  const transform = (doc, ret) => {
    // remove selected fields
    hideFields.forEach((field) => {
      delete ret[field];
    });

    // optional safety: remove __v by default if not explicitly included
    if (!hideFields.includes("__v")) {
      delete ret.__v;
    }
    delete ret.image;

    //  remove default mongoose virtual "id"
    delete ret.id;

    return ret;
  };

  schema.set("toJSON", {
    virtuals: true,
    transform,
  });

  schema.set("toObject", {
    virtuals: true,
    transform,
  });
};
