const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL;
const API_BASE_URL = (configuredBaseUrl || "http://127.0.0.1:8000").replace(
  /\/+$/,
  "",
);

async function readResponseBody(response) {
  const responseText = await response.text();

  if (!responseText) {
    return null;
  }

  try {
    return JSON.parse(responseText);
  } catch {
    return { detail: responseText };
  }
}

export async function postJson(path, payload, signal) {
  let response;

  try {
    response = await fetch(API_BASE_URL + path, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal,
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }

    throw new Error(
      "Could not reach the FEVER Verdict API. Check that the backend is running at " +
        API_BASE_URL +
        ".",
    );
  }

  const data = await readResponseBody(response);

  if (!response.ok) {
    const serverMessage =
      data && (data.detail || data.message || data.error);
    throw new Error(
      serverMessage ||
        "The FEVER Verdict API returned an error (" +
          response.status +
          ").",
    );
  }

  return data;
}
