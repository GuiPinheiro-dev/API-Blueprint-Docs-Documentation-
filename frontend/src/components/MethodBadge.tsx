type Method = "GET" | "POST" | "PATCH" | "DELETE";

const MAP: Record<Method, string> = {
  GET:    "badge-method-get",
  POST:   "badge-method-post",
  PATCH:  "badge-method-patch",
  DELETE: "badge-method-delete",
};

export default function MethodBadge({ method }: { method: Method }) {
  return (
    <span className={`${MAP[method]} text-xs font-mono font-semibold px-2 py-0.5 rounded uppercase tracking-wider`}>
      {method}
    </span>
  );
}
