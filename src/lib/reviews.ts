export const averageOf = (reviews: { rating: number }[]) => reviews.reduce((n, r) => n + r.rating, 0) / reviews.length;

/** Where the stars at the top of a product page lead. */
export const summaryId = "reviews";
