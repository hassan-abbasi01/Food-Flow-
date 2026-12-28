export function BarList({ items }: { items: { label: string; value: number }[] }) {
  const most = Math.max(1, ...items.map((item) => item.value));
  return (
    <ul className="space-y-4">
      {items.map((item) => (
        <li key={item.label}>
          <div className="flex justify-between text-sm"><span className="font-medium">{item.label}</span><span className="font-bold tabular-nums">{item.value}</span></div>
          <div className="mt-1.5 h-2.5 rounded-r-sm bg-brand-600" style={{ width: `${(item.value / most) * 100}%` }} />
        </li>
      ))}
    </ul>
  );
}
