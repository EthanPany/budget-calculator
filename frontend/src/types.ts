export interface Item {
  '#': number;
  'Item': string;
  'Cost': number;
  'Category': string;
  'Date': string;
  'Split By': string;
  'Paid By': string;
  'Already paid': string;
  [key: string]: string | number;
}

export interface Balance {
  id: string;
  name: string;
  netBalance: number;
}

