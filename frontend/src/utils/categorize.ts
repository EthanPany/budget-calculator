export const categorize = (item: string) => {
  const lowerCaseItem = item.toLowerCase();
  
  // Transportation keywords
  if (lowerCaseItem.includes('hotel') || lowerCaseItem.includes('露营') || lowerCaseItem.includes('king frede') || lowerCaseItem.includes('camp') || lowerCaseItem.includes('solvang')) return 'Lodging';
  
  // Transportation keywords (expanded)
  if (lowerCaseItem.includes('car rental') || lowerCaseItem.includes('uber') || lowerCaseItem.includes('lyft') || 
      lowerCaseItem.includes('gas') || lowerCaseItem.includes('油费') || lowerCaseItem.includes('waymo') ||
      lowerCaseItem.includes('arco') || lowerCaseItem.includes('hertz') || lowerCaseItem.includes('parking') ||
      lowerCaseItem.includes('停车') || lowerCaseItem.includes('fuel') || lowerCaseItem.includes('rent-a-car') ||
      lowerCaseItem.includes('speedway') || lowerCaseItem.includes('liability') || lowerCaseItem.includes('保险') ||
      lowerCaseItem.includes('parkmobile') || lowerCaseItem.includes('meter parking') || lowerCaseItem.includes('ladot')) return 'Transport';
  
  // Food & Dining keywords (expanded)
  if (lowerCaseItem.includes('food') || lowerCaseItem.includes('餐') || lowerCaseItem.includes('菜') || 
      lowerCaseItem.includes('饭') || lowerCaseItem.includes('sushi') || lowerCaseItem.includes('baker') || 
      lowerCaseItem.includes('in-n-out') || lowerCaseItem.includes('炸鸡') || lowerCaseItem.includes('汉堡') ||
      lowerCaseItem.includes('mcdonald') || lowerCaseItem.includes('chick-fil-a') || lowerCaseItem.includes('uber eats') ||
      lowerCaseItem.includes('kitchen') || lowerCaseItem.includes('午餐') || lowerCaseItem.includes('晚餐') ||
      lowerCaseItem.includes('晚饭') || lowerCaseItem.includes('外卖') || lowerCaseItem.includes('papa johns') ||
      lowerCaseItem.includes('mexican') || lowerCaseItem.includes('墨西哥') || lowerCaseItem.includes('italian') ||
      lowerCaseItem.includes('mediterranean') || lowerCaseItem.includes('vietnamese') || lowerCaseItem.includes('越南') ||
      lowerCaseItem.includes('korean') || lowerCaseItem.includes('danish') || lowerCaseItem.includes('丹麦') ||
      lowerCaseItem.includes('ukrainian') || lowerCaseItem.includes('乌克兰') || lowerCaseItem.includes('thai') ||
      lowerCaseItem.includes('泰国') || lowerCaseItem.includes('barbecue') || lowerCaseItem.includes('烤肉') ||
      lowerCaseItem.includes('oyster') || lowerCaseItem.includes('生蚝') || lowerCaseItem.includes('burger') ||
      lowerCaseItem.includes('queen') || lowerCaseItem.includes('chicken') || lowerCaseItem.includes('fried') ||
      lowerCaseItem.includes('morning glory') || lowerCaseItem.includes('bakery') || lowerCaseItem.includes('boudin') ||
      lowerCaseItem.includes('clam') || lowerCaseItem.includes('蛤蜊') || lowerCaseItem.includes('soul food') ||
      lowerCaseItem.includes('fisherman') || lowerCaseItem.includes('渔人码头') || lowerCaseItem.includes('silicon valley') ||
      lowerCaseItem.includes('硅谷') || lowerCaseItem.includes('walmart') || lowerCaseItem.includes('沃尔玛') ||
      lowerCaseItem.includes('beverage') || lowerCaseItem.includes('饮料') || lowerCaseItem.includes('drink') ||
      lowerCaseItem.includes('cola') || lowerCaseItem.includes('可乐') || lowerCaseItem.includes('coffee') ||
      lowerCaseItem.includes('cafe') || lowerCaseItem.includes('restaurant') || lowerCaseItem.includes('dining') ||
      lowerCaseItem.includes('lunch') || lowerCaseItem.includes('dinner') || lowerCaseItem.includes('breakfast') ||
      lowerCaseItem.includes('noodle') || lowerCaseItem.includes('面') || lowerCaseItem.includes('rice') ||
      lowerCaseItem.includes('tsujita') || lowerCaseItem.includes('jang chon') || lowerCaseItem.includes('daeho')) return 'Food & Dining';
  
  // Activity keywords (expanded)
  if (lowerCaseItem.includes('alcatraz') || lowerCaseItem.includes('fishing') || lowerCaseItem.includes('kayaking') || 
      lowerCaseItem.includes('museum') || lowerCaseItem.includes('academy') || lowerCaseItem.includes('coit tower') ||
      lowerCaseItem.includes('gift shop') || lowerCaseItem.includes('cruise') || lowerCaseItem.includes('boat') ||
      lowerCaseItem.includes('船') || lowerCaseItem.includes('activity') || lowerCaseItem.includes('tour') ||
      lowerCaseItem.includes('sightseeing') || lowerCaseItem.includes('entertainment') || lowerCaseItem.includes('attraction') ||
      lowerCaseItem.includes('ticket') || lowerCaseItem.includes('admission') || lowerCaseItem.includes('entry')) return 'Activity';
  
  return 'Miscellaneous';
}; 