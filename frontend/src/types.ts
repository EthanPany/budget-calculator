export interface RawItem {
  Checkbox: string;
  Item: string;
  'Total Paid': string;
  Person: string;
  Note: string;
  'Pay by': string;
  'Created time': string;
  'Already paid': string;
}

export interface EnrichedItem {
  id?: number;
  item: string;
  total_cost: number;
  num_splitters: number;
  splitters: string;
  num_payers: number;
  payers: string;
  share_each: number;
  already_paid?: string;
  note?: string;
}

export interface Balance {
  id?: string;
  name: string;
  net_balance: number;
}

