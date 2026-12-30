// Pure management pricing in integer paise. Invoice GST stays in the checkout engine.
export function validRate(rate) {
  return (
    Number.isFinite(rate) &&
    rate >= 0 &&
    rate <= 100 &&
    Number(rate.toFixed(2)) === rate
  );
}
export function marginQuote(cost, margin, rate) {
  if (
    ![cost, margin].every(
      (v) => Number.isSafeInteger(v) && v >= 0 && v <= 1_000_000_000,
    ) ||
    !validRate(rate)
  )
    return;
  const estimatedTax = Math.round((margin * Math.round(rate * 100)) / 10000);
  const amount = cost + margin + estimatedTax;
  const base = Math.round((amount * 10000) / (10000 + Math.round(rate * 100)));
  return { amount, estimatedTax, base };
}
export function realisedMargin(amount, cost, rate) {
  const spread = amount - cost;
  return spread <= 0
    ? spread
    : Math.round((spread * 10000) / (10000 + Math.round(rate * 100)));
}
export function marginInput(price, cost, rate) {
  if (price == null || cost == null || rate == null || !Number.isFinite(rate))
    return "";
  return String(
    realisedMargin(price + Math.round((price * rate) / 100), cost, rate) / 100,
  );
}
