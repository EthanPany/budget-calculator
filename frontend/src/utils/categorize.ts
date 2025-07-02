export const categorize = (item: string) => {
  const lowerCaseItem = item.toLowerCase();
  if (lowerCaseItem.includes('hotel') || lowerCaseItem.includes('露营')) return 'Lodging';
  if (lowerCaseItem.includes('car rental') || lowerCaseItem.includes('uber') || lowerCaseItem.includes('lyft') || lowerCaseItem.includes('gas') || lowerCaseItem.includes('油费') || lowerCaseItem.includes('waymo')) return 'Transport';
  if (lowerCaseItem.includes('food') || lowerCaseItem.includes('餐') || lowerCaseItem.includes('菜') || lowerCaseItem.includes('饭') || lowerCaseItem.includes('sushi') || lowerCaseItem.includes('baker') || lowerCaseItem.includes('in-n-out') || lowerCaseItem.includes('炸鸡') || lowerCaseItem.includes('汉堡')) return 'Food & Dining';
  if (lowerCaseItem.includes('alcatraz') || lowerCaseItem.includes('fishing') || lowerCaseItem.includes('kayaking') || lowerCaseItem.includes('museum')) return 'Activity';
  return 'Miscellaneous';
}; 