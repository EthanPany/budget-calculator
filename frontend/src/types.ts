export interface ItemRow {
  item: string;
  total_cost: number;
  num_splitters: number;
  splitters: string;
  num_payers: number;
  payers: string;
  share_each: number;
}

export interface BalanceRow {
  name: string;
  net_balance: number;
}

