
const API_ROOT = `http://${window.location.hostname}:8000/api/`;

function getCookie(name) {
  const cookie = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith(`${name}=`));

  return cookie ? decodeURIComponent(cookie.slice(name.length + 1)) : "";
}

function messageFromBody(body, fallback) {
  if (typeof body?.detail === "string") return body.detail;

  if (body && typeof body === "object") {
    const messages = Object.values(body)
      .flat(Infinity)
      .filter((message) => typeof message === "string");

    if (messages.length) return messages.join(" ");
  }

  return fallback;
}

export async function apiRequest(path, { method = "GET", body } = {}) {
  const headers = {};
  const options = { method, credentials: "include", headers };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }

  if (!["GET", "HEAD", "OPTIONS"].includes(method.toUpperCase())) {
    const csrfToken = getCookie("csrftoken");

    if (!csrfToken) {
      throw new Error("Could not verify this request. Reload and try again.");
    }

    headers["X-CSRFToken"] = csrfToken;
  }

  const response = await fetch(`${API_ROOT}${path}`, options);
  const responseText = await response.text();

  let responseBody = null;

  if (responseText) {
    try {
      responseBody = JSON.parse(responseText);
    } catch {
      responseBody = null;
    }
  }

  if (!response.ok) {
    throw new Error(
      messageFromBody(responseBody, "The request failed. Please try again.")
    );
  }

  return responseBody;
}
