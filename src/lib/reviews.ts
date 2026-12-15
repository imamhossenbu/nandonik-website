export const averageOf = (reviews: { rating: number }[]) => reviews.reduce((n, r) => n + r.rating, 0) / reviews.length;

/** Where the stars at the top of a product page lead. */
export const summaryId = "reviews";

/** A link to this part of a product page opens the review form; the email after a delivery uses it. */
export const writeId = "write-review";
