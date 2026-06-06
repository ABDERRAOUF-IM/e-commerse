export const CURRENCY_SYMBOL = 'DA';

export const formatCurrency = (amount: number): string => {
  return `${amount.toFixed(2)} ${CURRENCY_SYMBOL}`;
};
