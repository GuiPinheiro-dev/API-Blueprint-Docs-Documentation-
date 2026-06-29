import { useState } from "react";
import { ENDPOINTS, TAGS, type EndpointDef } from "../lib/openapi";
import MethodBadge from "../components/MethodBadge";
import StatusBadge from "../components/StatusBadge";
import CodeBlock from "../components/CodeBlock";

export default function Reference() {
  const [activeTag, setActiveTag] = useState<string>("All");
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = activeTag === "All"
    ? ENDPOINTS
    : ENDPOINTS.filter((e) => e.tags.includes(activeTag));

  const toggle = (id: string) => setExpanded((p) => (p === id ? null : id));

  return (
    <main className="max-w-5xl mx-auto px-6 py-12 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-white">API Reference</h1>
        <p className="text-gray-400">
          Base URL:{" "}
          <code className="font-mono text-brand-400 text-sm">http://localhost:8080/api/v1</code>
        </p>
      </div>

      {/* Tag filter */}
      <div className="flex flex-wrap gap-2">
        {["All", ...TAGS].map((tag) => (
          <button
            key={tag}
            onClick={() => setActiveTag(tag)}
            className={`px-3 py-1 rounded-full text-sm transition-colors border ${
              activeTag === tag
                ? "bg-brand-500 text-white border-brand-500"
                : "border-border text-gray-400 hover:text-gray-200 hover:border-gray-500"
            }`}
          >
            {tag}
          </button>
        ))}
      </div>

      {/* Endpoint list */}
      <div className="space-y-2">
        {filtered.map((ep) => (
          <EndpointRow
            key={ep.operationId}
            ep={ep}
            isOpen={expanded === ep.operationId}
            onToggle={() => toggle(ep.operationId)}
          />
        ))}
      </div>
    </main>
  );
}

function EndpointRow({ ep, isOpen, onToggle }: { ep: EndpointDef; isOpen: boolean; onToggle: () => void }) {
  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-4 px-4 py-3 text-left hover:bg-surface-2 transition-colors"
      >
        <MethodBadge method={ep.method} />
        <code className="text-sm text-gray-200 font-mono flex-1">{ep.path}</code>
        {ep.auth && (
          <span className="text-xs px-2 py-0.5 rounded border border-amber-500/30 bg-amber-500/10 text-amber-400">
            🔒 auth
          </span>
        )}
        <span className="text-sm text-gray-400 hidden sm:block">{ep.summary}</span>
        <span className="text-gray-500 text-xs">{isOpen ? "▲" : "▼"}</span>
      </button>

      {isOpen && (
        <div className="border-t border-border bg-surface p-5 space-y-5">
          {ep.description && (
            <p className="text-sm text-gray-400 leading-relaxed">{ep.description}</p>
          )}

          {ep.auth && (
            <div className="flex items-center gap-2 text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded px-3 py-2">
              <span>🔒</span>
              <span>Requires <code className="font-mono">Authorization: Bearer &lt;token&gt;</code></span>
            </div>
          )}

          {ep.params && ep.params.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Parameters</h4>
              <div className="space-y-1">
                {ep.params.map((p) => (
                  <div key={p.name} className="flex items-start gap-3 text-sm py-1.5 border-b border-border/50 last:border-0">
                    <code className="font-mono text-brand-400 w-28 shrink-0 text-xs">{p.name}</code>
                    <span className="text-xs text-gray-500 px-1.5 py-0.5 rounded bg-surface-3 font-mono">{p.in}</span>
                    <span className="text-gray-300 text-xs">{p.description}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {ep.requestBody && (
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Request Body</h4>
              <CodeBlock
                code={JSON.stringify(ep.requestBody.example, null, 2)}
                lang="json"
                title="application/json"
              />
            </div>
          )}

          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Responses</h4>
            <div className="space-y-1">
              {Object.entries(ep.responses).map(([code, r]) => (
                <div key={code} className="flex items-center gap-3 py-1">
                  <StatusBadge code={code} />
                  <span className="text-sm text-gray-300">{r.description}</span>
                  {r.isError && (
                    <span className="text-xs text-gray-500 font-mono">application/problem+json</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
