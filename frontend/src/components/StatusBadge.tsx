interface Props {
  code: string;
  isError?: boolean;
}

function colorFor(code: string): string {
  const n = parseInt(code);
  if (n >= 500) return "text-red-400 bg-red-500/10 border-red-500/30";
  if (n >= 400) return "text-amber-400 bg-amber-500/10 border-amber-500/30";
  if (n >= 300) return "text-blue-400 bg-blue-500/10 border-blue-500/30";
  if (n >= 200) return "text-emerald-400 bg-emerald-500/10 border-emerald-500/30";
  return "text-gray-400 bg-gray-500/10 border-gray-500/30";
}

export default function StatusBadge({ code }: Props) {
  return (
    <span className={`font-mono text-xs font-bold px-1.5 py-0.5 rounded border ${colorFor(code)}`}>
      {code}
    </span>
  );
}
