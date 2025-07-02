/**
 * Converts a string like "John, Alice " into an array of title-cased names.
 * e.g., ["John", "Alice"]
 * Returns an empty array if the input is falsy.
 */
export const splitAndCleanNames = (names: string | undefined | null): string[] => {
  if (!names) {
    return [];
  }
  return names
    .split(',')
    .map(name =>
      name
        .trim()
        .replace(/\w\S*/g, txt => txt.charAt(0).toUpperCase() + txt.substring(1).toLowerCase())
    )
    .filter(name => name.length > 0);
};

/**
 * Parses a currency string (e.g., "$1,234.56" or "500") into a float.
 * Returns 0 if the input is not a valid number.
 */
export const parseMoney = (amount: string | undefined | null): number => {
  if (!amount) {
    return 0;
  }
  const numberString = String(amount).replace(/[^0-9.-]+/g, '');
  const value = parseFloat(numberString);
  return isNaN(value) ? 0 : value;
}; 