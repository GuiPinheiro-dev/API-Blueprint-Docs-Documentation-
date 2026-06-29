import CodeBlock from "../components/CodeBlock";
import StatusBadge from "../components/StatusBadge";

const ERROR_TYPES = [
  {
    type: "validation-error",
    status: "422",
    title: "Validation Error",
    when: "One or more request fields fail schema validation.",
    example: JSON.stringify({
      type: "https://automarket.api/problems/validation-error",
      title: "Validation Error",
      status: 422,
      detail: "One or more fields failed validation.",
      instance: "/api/v1/listings",
      errors: [
        { field: "price", message: "Must be greater than 0.", value: -500 },
        { field: "currency", message: "Must be exactly 3 characters.", value: "br" },
      ],
    }, null, 2),
  },
  {
    type: "unauthorized",
    status: "401",
    title: "Unauthorized",
    when: "Authorization header is missing, malformed, or the token is expired.",
    example: JSON.stringify({
      type: "https://automarket.api/problems/unauthorized",
      title: "Unauthorized",
      status: 401,
      detail: "Missing or malformed Authorization header.",
      instance: "/api/v1/listings",
    }, null, 2),
  },
  {
    type: "forbidden",
    status: "403",
    title: "Forbidden",
    when: "Token is valid but the user does not own the requested resource.",
    example: JSON.stringify({
      type: "https://automarket.api/problems/forbidden",
      title: "Forbidden",
      status: 403,
      detail: "You do not own this listing.",
      instance: "/api/v1/listings/3fa85f64",
    }, null, 2),
  },
  {
    type: "not-found",
    status: "404",
    title: "Resource Not Found",
    when: "The requested resource does not exist.",
    example: JSON.stringify({
      type: "https://automarket.api/problems/not-found",
      title: "Resource Not Found",
      status: 404,
      detail: "Listing was not found.",
      instance: "/api/v1/listings/bad-id",
    }, null, 2),
  },
  {
    type: "conflict",
    status: "409",
    title: "Conflict",
    when: "Registration with an email that is already registered.",
    example: JSON.stringify({
      type: "https://automarket.api/problems/conflict",
      title: "Conflict",
      status: 409,
      detail: "An account with this email address already exists.",
      instance: "/api/v1/auth/register",
    }, null, 2),
  },
  {
    type: "internal-error",
    status: "500",
    title: "Internal Server Error",
    when: "Unexpected server error. Details are intentionally vague to avoid leaking internals.",
    example: JSON.stringify({
      type: "https://automarket.api/problems/internal-error",
      title: "Internal Server Error",
      status: 500,
      detail: "An unexpected error occurred. Please try again later.",
      instance: "/api/v1/listings",
    }, null, 2),
  },
];

const SCHEMA = `// RFC 7807 Problem Detail object
interface ProblemDetail {
  type:     string;       // URI identifying the problem type
  title:    string;       // Human-readable summary (stable per type)
  status:   number;       // HTTP status code
  detail:   string;       // Specific explanation for this occurrence
  instance?: string;      // URI of the specific request that failed
  errors?:  FieldError[]; // Only present on 422
}

interface FieldError {
  field:   string;  // snake_case field name
  message: string;  // Human-readable reason
  value?:  unknown; // The invalid value (if safe to echo)
}`;

const HANDLING = `// TypeScript client error handling
try {
  const result = await listings.create(token, body);
} catch (e) {
  if (e instanceof ApiError) {
    switch (e.problem.status) {
      case 401: return redirectToLogin();
      case 403: return showPermissionDenied();
      case 422:
        // Field-level feedback
        e.problem.errors?.forEach(({ field, message }) => {
          setFieldError(field, message);
        });
        break;
      default:
        toast.error(e.problem.detail);
    }
  }
}`;

export default function Errors() {
  return (
    <main className="max-w-4xl mx-auto px-6 py-12 space-y-12">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-white">Error Handling</h1>
        <p className="text-gray-400 leading-relaxed">
          All errors follow{" "}
          <a
            href="https://www.rfc-editor.org/rfc/rfc7807"
            className="text-brand-400 hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            RFC 7807 — Problem Details for HTTP APIs
          </a>
          . The <code className="font-mono text-xs text-brand-400">Content-Type</code> is always{" "}
          <code className="font-mono text-xs text-brand-400">application/problem+json</code>.
        </p>
      </div>

      {/* Schema */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-white">Problem Detail Schema</h2>
        <CodeBlock code={SCHEMA} lang="typescript" title="types.ts" />
      </section>

      {/* Error types */}
      <section className="space-y-6">
        <h2 className="text-lg font-semibold text-white">Error Types</h2>
        {ERROR_TYPES.map((e) => (
          <div key={e.type} className="glass rounded-xl overflow-hidden">
            <div className="flex items-center gap-3 px-5 py-4 border-b border-border">
              <StatusBadge code={e.status} />
              <h3 className="font-semibold text-white">{e.title}</h3>
              <code className="text-xs font-mono text-gray-500 ml-auto hidden sm:block">
                /problems/{e.type}
              </code>
            </div>
            <div className="p-5 space-y-3">
              <p className="text-sm text-gray-400">{e.when}</p>
              <CodeBlock code={e.example} lang="json" />
            </div>
          </div>
        ))}
      </section>

      {/* Client handling */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-white">Client-Side Handling</h2>
        <p className="text-gray-400 text-sm">
          Because every error has a predictable <code className="font-mono text-brand-400 text-xs">status</code> and <code className="font-mono text-brand-400 text-xs">errors</code> array,
          clients can handle them generically without parsing free-form strings.
        </p>
        <CodeBlock code={HANDLING} lang="typescript" title="client.ts" />
      </section>
    </main>
  );
}
