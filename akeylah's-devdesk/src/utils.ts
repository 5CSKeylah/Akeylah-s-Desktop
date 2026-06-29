export function getRelativeDateString(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().split('T')[0];
}

export function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function getDayOfWeekName(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

export function getDayOfMonth(dateStr: string): string {
  return dateStr.split('-')[2];
}

export function getDaysOfWeek(): { dateStr: string; dayName: string; dayNum: string; isToday: boolean }[] {
  const today = new Date();
  const currentDayOfWeek = today.getDay(); // 0 is Sun, 1 is Mon...
  // Let's align the week starting on Monday (like the wireframe Mon, Tue, Wed, Thu, Fri, Sat, Sun)
  // Monday is 1, Sunday is 0 (we want Sunday to be index 6)
  const mondayOffset = currentDayOfWeek === 0 ? -6 : 1 - currentDayOfWeek;
  
  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(today.getDate() + mondayOffset + i);
    const dateStr = d.toISOString().split('T')[0];
    const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
    const dayNum = d.getDate().toString();
    const isToday = dateStr === today.toISOString().split('T')[0];
    days.push({ dateStr, dayName, dayNum, isToday });
  }
  return days;
}

export function getMonthRangeLabel(): string {
  const days = getDaysOfWeek();
  const first = days[0].dateStr;
  const last = days[6].dateStr;
  
  const fDate = new Date(first);
  const lDate = new Date(last);
  
  const fMonth = fDate.toLocaleDateString('en-US', { month: 'long' });
  const lMonth = lDate.toLocaleDateString('en-US', { month: 'long' });
  
  if (fMonth === lMonth) {
    return `${fMonth} ${fDate.getDate()} - ${lDate.getDate()}`;
  } else {
    return `${fMonth.substring(0,3)} ${fDate.getDate()} - ${lMonth.substring(0,3)} ${lDate.getDate()}`;
  }
}
