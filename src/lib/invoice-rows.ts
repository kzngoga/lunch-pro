type Line = { userId: string; name: string; date: string; price: number };

// One row per person and price, so every amount can be checked
export function summarize(lines: Line[]) {
  const groups = new Map<string, { name: string; price: number; dates: string[] }>();
  for (const line of lines) {
    const key = `${line.userId}:${line.price}`;
    const group = groups.get(key) ?? { name: line.name, price: line.price, dates: [] };
    group.dates.push(line.date);
    groups.set(key, group);
  }
  const rows = [...groups.values()]
    .map((g) => ({ ...g, dates: g.dates.sort(), lunches: g.dates.length, amount: g.dates.length * g.price }))
    .sort((a, b) => a.name.localeCompare(b.name) || a.price - b.price);
  return { rows, lunches: lines.length, total: lines.reduce((total, line) => total + line.price, 0) };
}

export function payerName(title: string, names: string[]) {
  if (title) return title;
  if (names.length < 3) return names.join(" and ") || "No one";
  return `${names[0]} and ${names.length - 1} others`;
}
