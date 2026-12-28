const rupees = new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 });

/** 1250 -> "Rs. 1,250" */
export function formatMoney(amount: number): string {
  return `Rs. ${rupees.format(amount)}`;
}

/** 125000 -> "125K". Used only on chart axes, where space is small. */
export function formatCompact(value: number): string {
  return value >= 1000 ? `${Number((value / 1000).toFixed(1))}K` : String(value);
}
