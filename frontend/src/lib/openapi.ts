export interface EndpointDef {
  method: "GET" | "POST" | "PATCH" | "DELETE";
  path: string;
  operationId: string;
  summary: string;
  description?: string;
  auth?: boolean;
  tags: string[];
  params?: ParamDef[];
  requestBody?: { example: unknown };
  responses: Record<string, ResponseDef>;
}

interface ParamDef {
  name: string;
  in: "query" | "path";
  description: string;
  schema: { type: string; example?: unknown };
}

interface ResponseDef {
  description: string;
  isError?: boolean;
}

export const ENDPOINTS: EndpointDef[] = [
  {
    method: "GET",
    path: "/health",
    operationId: "getHealth",
    summary: "Service health check",
    tags: ["Health"],
    responses: {
      "200": { description: "Service is healthy" },
      "503": { description: "Service is degraded", isError: true },
    },
  },
  {
    method: "POST",
    path: "/auth/register",
    operationId: "register",
    summary: "Create a new account",
    description: "Registers a new user and returns a JWT access token immediately.",
    tags: ["Auth"],
    requestBody: {
      example: { name: "João Silva", email: "joao@example.com", password: "S3cur3P@ss!" },
    },
    responses: {
      "201": { description: "Account created" },
      "409": { description: "Email already in use", isError: true },
      "422": { description: "Validation error", isError: true },
    },
  },
  {
    method: "POST",
    path: "/auth/login",
    operationId: "login",
    summary: "Authenticate and get a token",
    tags: ["Auth"],
    requestBody: {
      example: { email: "joao@example.com", password: "S3cur3P@ss!" },
    },
    responses: {
      "200": { description: "Authenticated" },
      "401": { description: "Invalid credentials", isError: true },
      "422": { description: "Validation error", isError: true },
    },
  },
  {
    method: "GET",
    path: "/auth/me",
    operationId: "getMe",
    summary: "Get current user profile",
    auth: true,
    tags: ["Auth"],
    responses: {
      "200": { description: "Current user" },
      "401": { description: "Unauthorized", isError: true },
    },
  },
  {
    method: "GET",
    path: "/listings",
    operationId: "listListings",
    summary: "List vehicle listings",
    description: "Paginated list with filtering by make, model, year, price, condition, location.",
    tags: ["Listings"],
    params: [
      { name: "page", in: "query", description: "Page number (default 1)", schema: { type: "integer", example: 1 } },
      { name: "per_page", in: "query", description: "Items per page, max 100", schema: { type: "integer", example: 20 } },
      { name: "make", in: "query", description: "Filter by make (exact, case-insensitive)", schema: { type: "string", example: "Toyota" } },
      { name: "condition", in: "query", description: "new | used | certified", schema: { type: "string", example: "used" } },
      { name: "price_max", in: "query", description: "Maximum price", schema: { type: "number", example: 150000 } },
    ],
    responses: {
      "200": { description: "Paginated listing array + meta" },
    },
  },
  {
    method: "GET",
    path: "/listings/{id}",
    operationId: "getListing",
    summary: "Get a single listing by ID",
    tags: ["Listings"],
    params: [
      { name: "id", in: "path", description: "UUID of the listing", schema: { type: "string", example: "3fa85f64-5717-4562-b3fc-2c963f66afa6" } },
    ],
    responses: {
      "200": { description: "Listing found" },
      "404": { description: "Not found", isError: true },
    },
  },
  {
    method: "POST",
    path: "/listings",
    operationId: "createListing",
    summary: "Create a new listing",
    auth: true,
    tags: ["Listings"],
    requestBody: {
      example: {
        title: "Toyota Corolla 2022 - Excelente Estado",
        make: "Toyota", model: "Corolla", year: 2022,
        mileage_km: 28000, price: 115000, currency: "BRL",
        condition: "used", description: "Único dono.", location: "São Paulo, SP",
      },
    },
    responses: {
      "201": { description: "Listing created — Location header set" },
      "401": { description: "Unauthorized", isError: true },
      "422": { description: "Validation error", isError: true },
    },
  },
  {
    method: "PATCH",
    path: "/listings/{id}",
    operationId: "updateListing",
    summary: "Partially update a listing",
    description: "Only the owner can update. All fields are optional.",
    auth: true,
    tags: ["Listings"],
    requestBody: { example: { price: 109900, mileage_km: 30500 } },
    responses: {
      "200": { description: "Updated listing" },
      "401": { description: "Unauthorized", isError: true },
      "403": { description: "Forbidden — not the owner", isError: true },
      "404": { description: "Not found", isError: true },
      "422": { description: "Validation error", isError: true },
    },
  },
  {
    method: "DELETE",
    path: "/listings/{id}",
    operationId: "deleteListing",
    summary: "Delete a listing",
    description: "Only the owner can delete. Returns 204 No Content.",
    auth: true,
    tags: ["Listings"],
    responses: {
      "204": { description: "Deleted" },
      "401": { description: "Unauthorized", isError: true },
      "403": { description: "Forbidden", isError: true },
      "404": { description: "Not found", isError: true },
    },
  },
];

export const TAGS = [...new Set(ENDPOINTS.flatMap((e) => e.tags))];
