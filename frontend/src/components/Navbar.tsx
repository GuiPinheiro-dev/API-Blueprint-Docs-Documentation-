import { NavLink } from "react-router-dom";

const LINKS = [
  { to: "/", label: "Overview" },
  { to: "/reference", label: "API Reference" },
  { to: "/playground", label: "Playground" },
  { to: "/errors", label: "Error Handling" },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/90 backdrop-blur-sm">
      <nav className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
        <NavLink to="/" className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-brand-500 flex items-center justify-center text-white text-sm font-bold">
            A
          </div>
          <span className="font-semibold text-white">AutoMarket</span>
          <span className="text-xs px-1.5 py-0.5 rounded bg-brand-500/20 text-brand-400 border border-brand-500/30 font-mono">
            v1
          </span>
        </NavLink>

        <div className="flex items-center gap-1">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-md text-sm transition-colors ${
                  isActive
                    ? "bg-surface-3 text-white"
                    : "text-gray-400 hover:text-gray-200 hover:bg-surface-2"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </div>

        <a
          href="https://github.com/guivalen/automarket-api"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs px-3 py-1.5 rounded-md border border-border text-gray-400 hover:text-gray-200 hover:border-gray-500 transition-colors"
        >
          GitHub →
        </a>
      </nav>
    </header>
  );
}
