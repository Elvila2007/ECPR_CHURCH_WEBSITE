const slugify = require('slugify');

const makeSlug = (text) => slugify(text, { lower: true, strict: true, trim: true });

const generateUniqueSlug = async (Model, text, excludeId = null) => {
  let base = makeSlug(text);
  let slug = base;
  let count = 1;
  while (true) {
    const query = { slug };
    if (excludeId) query._id = { $ne: excludeId };
    const exists = await Model.findOne(query).select('_id');
    if (!exists) return slug;
    slug = `${base}-${count++}`;
  }
};

module.exports = { makeSlug, generateUniqueSlug };
