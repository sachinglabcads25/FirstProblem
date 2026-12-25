type RegistrationApiPayload = {
  error?: string;
  retryAfterSeconds?: number;
  [key: string]: unknown;
};

function isRecord(value: unknown): value is RegistrationApiPayload {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function responseError(status: number): string {
  if (status >= 500) return "The service is temporarily unavailable. Please try again shortly.";
  if (status === 429) return "Too many requests. Please wait before trying again.";
  return `The request could not be completed (HTTP ${status}).`;
}

export async function postRegistrationJson(path: string, body: unknown, token?: string): Promise<RegistrationApiPayload> {
  let response: Response;
  try {
    response = await fetch(path, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Could not connect to the server. Check your connection and try again.");
  }

  let payload: unknown;
  try {
    const responseText = await response.text();
    if (!responseText.trim()) throw new Error("The server returned an empty response.");
    payload = JSON.parse(responseText);
  } catch {
    if (!response.ok) throw new Error(responseError(response.status));
    throw new Error("The server returned an invalid response. Please try again.");
  }

  if (!isRecord(payload)) {
    if (!response.ok) throw new Error(responseError(response.status));
    throw new Error("The server returned an invalid response. Please try again.");
  }
  if (!response.ok) {
    throw new Error(typeof payload.error === "string" ? payload.error : responseError(response.status));
  }
  return payload;
}
