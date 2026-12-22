// Shared shop arithmetic. Used by the home page and by the tests, so the
// number a visitor sees and the number a test checks come from one place.

export const FL_OZ = 29.5735;

export const euro = (n) => "€" + n.toFixed(2);

/** Price per 100 ml (or another unit) for a bottle of `volumeMl`. */
export function unitPrice(total, volumeMl, per = 100) {
  if (!(volumeMl > 0)) throw new Error("volume must be more than zero");
  return total / (volumeMl / per);
}

/** Price per US fluid ounce for a bottle of `volumeMl`. */
export function perFlOz(total, volumeMl) {
  return total / (volumeMl / FL_OZ);
}

/**
 * Omnibus Art 6a: a reduction only counts when the sale is below the lowest
 * price of the 30 days before it. A sale exactly equal to the earlier low is
 * not a discount.
 */
export function isRealDiscount(sale, priorLow) {
  return sale < priorLow;
}
