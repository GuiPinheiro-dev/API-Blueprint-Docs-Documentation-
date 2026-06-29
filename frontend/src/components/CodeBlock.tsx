import { useState } from "react";

interface Props {
  code: string;
  lang?: string;
  title?: string;
}

export default function CodeBlock({ code, lang = "json", title }: Props) {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-lg overflow-hidden border border-border">
      {title && (
        <div className="flex items-center justify-between px-4 py-2 bg-surface-3 border-b border-border">
          <span className="text-xs text-gray-400 font-mono">{title}</span>
          <span className="text-xs text-gray-500 uppercase tracking-wider">{lang}</span>
        </div>
      )}
      <div className="relative group">
        <pre className="p-4 text-sm text-gray-300 font-mono overflow-x-auto leading-relaxed bg-surface">
          <code>{code}</code>
        </pre>
        <button
          onClick={copy}
          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity text-xs px-2 py-1 rounded bg-surface-3 border border-border text-gray-400 hover:text-gray-100"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
    </div>
  );
}
