type ApiError = { error?: string };

function unavailableError(response: Response): Error {
  if (response.status === 502 || response.status === 503) {
    return new Error("The testimonials service is unavailable. Start the API and check the PostgreSQL connection.");
  }
  if (response.status >= 500) {
    return new Error(`The API returned an error (HTTP ${response.status}). Check that the Node API and PostgreSQL are running.`);
  }
  return new Error(`The API request failed (HTTP ${response.status}). Please try again.`);
}

async function readJsonResponse<T>(response: Response): Promise<T & ApiError> {
  const text = await response.text();
  let body: T & ApiError;
  try {
    body = JSON.parse(text) as T & ApiError;
  } catch {
    if (!response.ok) throw unavailableError(response);
    throw new Error("The API returned an empty or invalid response. Please try again.");
  }
  if (!response.ok) throw new Error(body.error || unavailableError(response).message);
  return body;
}

async function getCsrfToken(): Promise<string> {
  const response = await fetch("/api/auth/csrf", { credentials: "include" });
  const body = await readJsonResponse<{ csrfToken?: string }>(response);
  if (!response.ok || !body.csrfToken) {
    throw new Error("Could not verify this request. Refresh the page and try again.");
  }
  return body.csrfToken;
}

export async function apiRequest<T>(path: string, method = "GET", data?: unknown): Promise<T> {
  const headers: Record<string, string> = {};
  if (data !== undefined) headers["Content-Type"] = "application/json";
  if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
    headers["X-CSRF-Token"] = await getCsrfToken();
  }
  const response = await fetch(path, {
    method,
    headers,
    credentials: "include",
    body: data === undefined ? undefined : JSON.stringify(data),
  });
  if (response.status === 204) return undefined as T;
  return readJsonResponse<T>(response);
}

export async function apiUpload<T>(path: string, method: "POST" | "PUT", data: FormData): Promise<T> {
  const response = await fetch(path, {
    method,
    headers: { "X-CSRF-Token": await getCsrfToken() },
    credentials: "include",
    body: data,
  });
  return readJsonResponse<T>(response);
}
