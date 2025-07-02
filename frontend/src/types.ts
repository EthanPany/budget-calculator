// A row directly from the user's uploaded CSV file.
// All values are strings initially.
export interface RawCsvRow {
  [header: string]: string;
}

// A processed, cleaned, and calculated line item from the CSV.
export interface EnrichedItem {
  id: string; // A unique ID for React's rendering keys.
  item: string;
  totalCost: number;
  sharePerPerson: number;
  splitters: {
    name: string;
    isPaid: boolean; // True if this person was in the 'Already Paid' column for this item.
  }[];
  payers: string[];
}

// The final calculated net balance for each person across all items.
export interface Balance {
  name: string;
  netBalance: number;
}

