import { Link } from "react-router-dom";
import CodeBlock from "../components/CodeBlock";

const FEATURES = [
  {
    icon: "◈",
    title: "Design First",
    desc: "OpenAPI 3.1 spec written before a single line of implementation code. The contract is the source of truth.",
  },
  {
    icon: "⬡",
    title: "RFC 7807 Errors",
    desc: "Every error returns structured Problem Details with type, title, status, detail, and field-level validation messages.",
  },
  {
    icon: "⊞",
    title: "Pagination & Filtering",
    desc: "Offset pagination with RFC 5988 Link headers. Rich query filters: make, model, year range, price range, condition.",
  },
  {
    icon: "◎",
    title: "JWT Authentication",
    desc: "Stateless Bearer tokens via HS256. Token validation at the middleware layer, ownership enforced at the service layer.",
  },
  {
    icon: "⬢",
    title: "Embedded SQLite",
    desc: "Zero external dependencies. WAL mode, foreign keys enforced, indexed hot columns. Ready to swap for Postgres.",
  },
  {
    icon: "△",
    title: "Clean Architecture",
    desc: "Handler → Service → Repository. Each layer owns its concern. Domain errors mapped to HTTP Problem Details.",
  },
];

const QUICK_START = `# 1. Run the API
cd backend && go run ./cmd/api

# 2. Register
curl -X POST http://localhost:8080/api/v1/auth/register \\
  -H "Content-Type: application/json" \\
  -d '{"name":"João","email":"joao@example.com","password":"S3cur3P@ss!"}'

# 3. List listings
curl http://localhost:8080/api/v1/listings?make=Toyota&condition=used&per_page=5`;

const ERROR_EXAMPLE = `// Every error follows RFC 7807 — predictable, parseable.
HTTP/1.1 422 Unprocessable Entity
Content-Type: application/problem+json

{
  "type": "https://automarket.api/problems/validation-error",
  "title": "Validation Error",
  "status": 422,
  "detail": "One or more fields failed validation.",
  "instance": "/api/v1/listings",
  "errors": [
    { "field": "price",    "message": "Must be greater than 0.", "value": -500 },
    { "field": "currency", "message": "Must be exactly 3 characters.", "value": "br" }
  ]
}`;

export default function Home() {
  return (
    <main className="max-w-7xl mx-auto px-6 py-16 space-y-24">

      {/* Hero */}
      <section className="text-center space-y-6 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-brand-500/40 bg-brand-500/10 text-brand-400 text-xs font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
          Go · chi · SQLite · OpenAPI 3.1 · RFC 7807
        </div>

        <h1 className="text-5xl font-bold tracking-tight text-white leading-tight">
          A REST API built like<br />
          <span className="text-brand-400">a product, not a prototype</span>
        </h1>

        <p className="text-lg text-gray-400 leading-relaxed">
          AutoMarket is a vehicle listing API designed contract-first. Every endpoint is
          spec'd before implementation. Every error is structured. Every response is predictable.
        </p>

        <div className="flex items-center justify-center gap-4">
          <Link
            to="/reference"
            className="px-5 py-2.5 rounded-lg bg-brand-500 hover:bg-brand-600 text-white font-medium transition-colors"
          >
            API Reference →
          </Link>
          <Link
            to="/playground"
            className="px-5 py-2.5 rounded-lg border border-border hover:border-gray-500 text-gray-300 hover:text-white transition-colors"
          >
            Try it live
          </Link>
        </div>
      </section>

      {/* Feature grid */}
      <section className="space-y-8">
        <h2 className="text-xl font-semibold text-white text-center">Design decisions</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="glass rounded-xl p-5 space-y-3 hover:border-brand-500/50 transition-colors">
              <span className="text-2xl text-brand-400">{f.icon}</span>
              <h3 className="font-semibold text-white">{f.title}</h3>
              <p className="text-sm text-gray-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Quick start */}
      <section className="grid lg:grid-cols-2 gap-8 items-start">
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-white">Quick start</h2>
          <p className="text-gray-400 text-sm leading-relaxed">
            Go 1.23+ required. Embeds SQLite — no Postgres setup needed.
            The database is created automatically on first run.
          </p>
          <div className="space-y-2 text-sm">
            {[
              ["Port", "8080 (configurable via PORT)"],
              ["Base URL", "/api/v1"],
              ["Auth", "JWT Bearer (HS256)"],
              ["Database", "SQLite WAL (automarket.db)"],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center gap-3">
                <span className="text-gray-500 w-20 shrink-0">{k}</span>
                <code className="text-brand-400 font-mono text-xs">{v}</code>
              </div>
            ))}
          </div>
        </div>
        <CodeBlock code={QUICK_START} lang="bash" title="terminal" />
      </section>

      {/* Error format */}
      <section className="space-y-4">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold text-white">RFC 7807 — Problem Details</h2>
            <p className="text-gray-400 text-sm">
              No surprises. The error format is always{" "}
              <code className="text-brand-400 font-mono text-xs">application/problem+json</code>.
            </p>
          </div>
          <Link to="/errors" className="text-sm text-brand-400 hover:underline">
            Full error reference →
          </Link>
        </div>
        <CodeBlock code={ERROR_EXAMPLE} lang="http" title="422 Unprocessable Entity" />
      </section>

      {/* Stack */}
      <section className="glass rounded-xl p-8 space-y-6">
        <h2 className="text-lg font-semibold text-white">Stack</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: "Runtime", value: "Go 1.23", note: "net/http standard library" },
            { label: "Router", value: "chi v5", note: "lightweight, idiomatic" },
            { label: "Database", value: "SQLite (WAL)", note: "via modernc.org/sqlite" },
            { label: "Auth", value: "JWT HS256", note: "golang-jwt/jwt v5" },
            { label: "Validation", value: "go-playground/validator", note: "struct tags" },
            { label: "Password", value: "bcrypt", note: "cost=10" },
            { label: "Frontend", value: "React 18 + Vite", note: "Tailwind CSS" },
            { label: "Spec", value: "OpenAPI 3.1", note: "design-first YAML" },
          ].map((s) => (
            <div key={s.label} className="space-y-1">
              <span className="text-xs text-gray-500 uppercase tracking-wider">{s.label}</span>
              <p className="text-sm font-medium text-white font-mono">{s.value}</p>
              <p className="text-xs text-gray-500">{s.note}</p>
            </div>
          ))}
        </div>
      </section>

    </main>
  );
}
