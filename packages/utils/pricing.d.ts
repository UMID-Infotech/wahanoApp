export declare function validRate(rate: number): boolean;
export declare function marginQuote(
  cost: number,
  margin: number,
  rate: number,
): { amount: number; estimatedTax: number; base: number } | undefined;
export declare function realisedMargin(
  amount: number,
  cost: number,
  rate: number,
): number;
export declare function marginInput(
  price?: number,
  cost?: number,
  rate?: number,
): string;
