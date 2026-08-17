export function formatPrice(amount) {
  const value = Number(amount) || 0;
  return `Tk ${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} BDT`;
}
