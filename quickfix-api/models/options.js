// strict: false keeps any extra field the website sends.
// toJSON hides MongoDB's own _id and __v, so the data looks like JSON Server's.
module.exports = {
  strict: false,
  versionKey: false,
  toJSON: {
    transform: (doc, ret) => {
      delete ret._id;
      return ret;
    },
  },
};
