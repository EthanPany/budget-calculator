import type { RawItem, EnrichedItem, Balance } from '../types';

export const parseMoney = (moneyStr: string): number => {
  if (typeof moneyStr !== 'string') {
    return 0.0;
  }
  const valueStr = moneyStr.replace(/[^\d.]/g, '');
  if (!valueStr) {
    return 0.0;
  }
  return parseFloat(valueStr);
};

export const splitPeople = (peopleStr: string): string[] => {
  if (typeof peopleStr !== 'string' || !peopleStr.trim()) {
    return [];
  }
  return peopleStr.split(',').map(name => name.trim()).filter(Boolean);
};

export const calculateBalances = (data: RawItem[]): { enrichedItems: EnrichedItem[], balances: Balance[] } => {
  const balancesMap = new Map<string, number>();
  const enrichedItems: EnrichedItem[] = [];

  for (const [index, row] of data.entries()) {
    const itemName = row['Item'];
    const cost = parseMoney(row['Total Paid']);

    if (cost === 0.0) {
      console.warn(`Row ${index + 2} ('${itemName}'): 'Total Paid' is empty or zero. Skipping.`);
      continue;
    }

    const splitters = splitPeople(row['Person']);
    if (splitters.length === 0) {
      console.warn(`Row ${index + 2} ('${itemName}'): 'Person' (splitters) is empty. Skipping.`);
      continue;
    }

    const allPayers = splitPeople(row['Pay by']);
    if (allPayers.length > 1) {
        console.warn(`Row ${index + 2} ('${itemName}'): Multiple people found in 'Pay by'. Only using the first: '${allPayers[0]}'.`);
    }

    const payers = allPayers.slice(0, 1);
    if (payers.length === 0) {
      console.warn(`Row ${index + 2} ('${itemName}'): 'Pay by' (payers) is empty. Skipping.`);
      continue;
    }

    // Parse already paid people
    const alreadyPaidPeople = splitPeople(row['Already paid'] || '');
    
    // Calculate share per person
    const sharePerPerson = cost / splitters.length;
    
    // Initialize balances for new people
    for (const person of splitters) {
      if (!balancesMap.has(person)) {
        balancesMap.set(person, 0);
      }
    }
    for (const person of payers) {
      if (!balancesMap.has(person)) {
        balancesMap.set(person, 0);
      }
    }
    
    // Calculate how much each person should pay
    splitters.forEach(splitter => {
      // Only debit if they haven't already paid
      if (!alreadyPaidPeople.includes(splitter)) {
        balancesMap.set(splitter, (balancesMap.get(splitter) || 0) - sharePerPerson);
      }
    });
    
    // Credit the payer, but only for the amount they actually paid out of pocket
    if (payers.length > 0) {
      const payer = payers[0];
      
      // Calculate total amount already paid by others
      let totalAlreadyPaid = 0;
      alreadyPaidPeople.forEach(person => {
        if (splitters.includes(person)) {
          totalAlreadyPaid += sharePerPerson;
        }
      });
      
      // The payer should only be credited for what they actually paid out of pocket
      const actualAmountPaid = cost - totalAlreadyPaid;
      balancesMap.set(payer, (balancesMap.get(payer) || 0) + actualAmountPaid);
    }

    enrichedItems.push({
      item: itemName,
      total_cost: cost,
      num_splitters: splitters.length,
      splitters: splitters.join(','),
      num_payers: payers.length,
      payers: payers.join(','),
      share_each: sharePerPerson,
      already_paid: alreadyPaidPeople.join(','), // Add this field to track who already paid
      note: row['Note'] || '' // Pass through the note from the CSV
    });
  }

  // Rounding fix
  let totalBalance = 0;
  for (const balance of balancesMap.values()) {
    totalBalance += balance;
  }

  if (totalBalance !== 0) {
    console.info(`Total balance is not zero (${totalBalance.toFixed(2)}). Applying rounding fix.`);
    if (balancesMap.size > 0) {
      const firstPerson = Array.from(balancesMap.keys()).sort()[0];
      balancesMap.set(firstPerson, (balancesMap.get(firstPerson) || 0) - totalBalance);
    }
  }

  const balances: Balance[] = Array.from(balancesMap.entries()).map(([name, net_balance]) => ({
    name,
    net_balance: parseFloat(net_balance.toFixed(2))
  }));

  return { enrichedItems, balances };
}; 