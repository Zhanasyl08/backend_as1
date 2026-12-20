function validate(body, partial) {
  const details = [];
  const movie = {};
  for (const field of ['title', 'genre']) {
    if (!Object.hasOwn(body, field)) {
      if (!partial) details.push(field + ' is required');
    } else if (typeof body[field] !== 'string' || !body[field].trim()) {
      details.push(field + ' must be a non-empty string');
    } else {
      movie[field] = body[field].trim();
    }
  }

  const { year, rating } = body;
  const current = new Date().getFullYear();
  if (year !== undefined) {
    if (!Number.isInteger(year) || year < 1888 || year > current) {
      details.push(`year must be an integer from 1888 to ${current}`);
    } else movie.year = year;
  }
  if (rating !== undefined) {
    if (!Number.isFinite(rating) || rating < 0 || rating > 10) {
      details.push('rating must be a number from 0 to 10');
    } else movie.rating = rating;
  }
  return { movie, details };
}

module.exports = validate;
