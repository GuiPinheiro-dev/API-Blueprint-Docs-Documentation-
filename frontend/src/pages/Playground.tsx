import { useState } from "react";
import { auth, listings, ApiError, type ListingFilter } from "../lib/api";
import CodeBlock from "../components/CodeBlock";

type Tab = "auth" | "listings";

export default function Playground() {
  const [tab, setTab] = useState<Tab>("auth");
  const [token, setToken] = useState("");

  return (
    <main className="max-w-5xl mx-auto px-6 py-12 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-white">Live Playground</h1>
        <p className="text-gray-400 text-sm">
          Make real requests to the API. Start the backend first:{" "}
          <code className="font-mono text-brand-400">cd backend && go run ./cmd/api</code>
        </p>
      </div>

      {token && (
        <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded px-3 py-2">
          <span>✓</span>
          <span>Authenticated — token stored for protected requests</span>
          <button onClick={() => setToken("")} className="ml-auto text-gray-500 hover:text-gray-300">
            Clear
          </button>
        </div>
      )}

      <div className="flex gap-2 border-b border-border">
        {(["auth", "listings"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm capitalize border-b-2 -mb-px transition-colors ${
              tab === t ? "border-brand-500 text-white" : "border-transparent text-gray-400 hover:text-gray-200"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "auth" && <AuthTab onToken={setToken} currentToken={token} />}
      {tab === "listings" && <ListingsTab token={token} />}
    </main>
  );
}

// ── Auth Tab ──────────────────────────────────────────────────────

function AuthTab({ onToken, currentToken }: { onToken: (t: string) => void; currentToken: string }) {
  const [name, setName] = useState("João Silva");
  const [email, setEmail] = useState("joao@example.com");
  const [password, setPassword] = useState("S3cur3P@ss!");
  const [result, setResult] = useState<unknown>(null);
  const [loading, setLoading] = useState<string | null>(null);

  const run = async (action: "register" | "login" | "me") => {
    setLoading(action);
    try {
      let res: unknown;
      if (action === "register") res = await auth.register({ name, email, password });
      else if (action === "login") res = await auth.login({ email, password });
      else res = await auth.me(currentToken);

      if (action !== "me" && res && typeof res === "object" && "access_token" in res) {
        onToken((res as { access_token: string }).access_token);
      }
      setResult(res);
    } catch (e) {
      setResult(e instanceof ApiError ? e.problem : { error: String(e) });
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass rounded-xl p-5 space-y-4">
        <h3 className="font-semibold text-white text-sm">Credentials</h3>
        <div className="grid sm:grid-cols-3 gap-3">
          <Field label="Name" value={name} onChange={setName} />
          <Field label="Email" value={email} onChange={setEmail} type="email" />
          <Field label="Password" value={password} onChange={setPassword} type="password" />
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <ActionBtn label="POST /auth/register" loading={loading === "register"} onClick={() => run("register")} />
          <ActionBtn label="POST /auth/login" loading={loading === "login"} onClick={() => run("login")} />
          <ActionBtn label="GET /auth/me" loading={loading === "me"} onClick={() => run("me")} disabled={!currentToken} />
        </div>
      </div>
      {!!result && (
        <CodeBlock
          code={JSON.stringify(result, null, 2)}
          lang="json"
          title="Response"
        />
      )}
    </div>
  );
}

// ── Listings Tab ──────────────────────────────────────────────────

function ListingsTab({ token }: { token: string }) {
  const [filter, setFilter] = useState<ListingFilter>({ per_page: 5 });
  const [result, setResult] = useState<unknown>(null);
  const [loading, setLoading] = useState(false);

  const run = async () => {
    setLoading(true);
    try {
      setResult(await listings.list(filter));
    } catch (e) {
      setResult(e instanceof ApiError ? e.problem : { error: String(e) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass rounded-xl p-5 space-y-4">
        <h3 className="font-semibold text-white text-sm">GET /listings — Filters</h3>
        <div className="grid sm:grid-cols-3 gap-3">
          <Field label="make" value={filter.make ?? ""} onChange={(v) => setFilter((f) => ({ ...f, make: v || undefined }))} />
          <Field label="condition" value={filter.condition ?? ""} onChange={(v) => setFilter((f) => ({ ...f, condition: (v as "used") || undefined }))} placeholder="new | used | certified" />
          <Field label="price_max" value={String(filter.price_max ?? "")} onChange={(v) => setFilter((f) => ({ ...f, price_max: v ? Number(v) : undefined }))} type="number" />
          <Field label="year_min" value={String(filter.year_min ?? "")} onChange={(v) => setFilter((f) => ({ ...f, year_min: v ? Number(v) : undefined }))} type="number" />
          <Field label="per_page" value={String(filter.per_page ?? 5)} onChange={(v) => setFilter((f) => ({ ...f, per_page: Number(v) }))} type="number" />
          <Field label="page" value={String(filter.page ?? 1)} onChange={(v) => setFilter((f) => ({ ...f, page: Number(v) }))} type="number" />
        </div>
        <ActionBtn label="Run →" loading={loading} onClick={run} />
      </div>

      {!!result && (
        <CodeBlock
          code={JSON.stringify(result, null, 2)}
          lang="json"
          title="Response"
        />
      )}

      {!token && (
        <p className="text-xs text-amber-400 text-center">
          Login in the Auth tab to try protected endpoints (POST / PATCH / DELETE).
        </p>
      )}
    </div>
  );
}

// ── Shared form helpers ────────────────────────────────────────────

function Field({
  label, value, onChange, type = "text", placeholder,
}: {
  label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string;
}) {
  return (
    <div className="space-y-1">
      <label className="text-xs text-gray-400 font-mono">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-surface border border-border rounded-md px-3 py-1.5 text-sm text-gray-200 focus:outline-none focus:border-brand-500 transition-colors font-mono"
      />
    </div>
  );
}

function ActionBtn({
  label, loading, onClick, disabled,
}: {
  label: string; loading: boolean; onClick: () => void; disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={loading || disabled}
      className="px-4 py-2 rounded-lg bg-brand-500 hover:bg-brand-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors flex items-center gap-2"
    >
      {loading && <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
      {label}
    </button>
  );
}
