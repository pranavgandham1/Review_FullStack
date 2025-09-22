// src/api.js
// Backwards-compatible central API helper
const baseUrl = "http://localhost:5000";

function _getCookie(name) {
  const cookies = document.cookie ? document.cookie.split(";") : [];
  for (let c of cookies) {
    const [k, v] = c.split("=").map(s => s && s.trim());
    if (k === name) return decodeURIComponent(v || "");
  }
  return "";
}

export function setSession(name, value, days = 1) {
  const D = new Date();
  D.setTime(D.getTime() + days * 24 * 60 * 60 * 1000);
  document.cookie = `${name}=${encodeURIComponent(value)};expires=${D.toUTCString()};path=/;`;
}

export function getSession(name) {
  return _getCookie(name) || "";
}

/**
 * callApi(method, urlPath, body = null, ResponseHandler = undefined)
 * - method: "GET","POST","PUT","DELETE"
 * - urlPath: path like "/users/signin" or full url starting with http
 * - body: JS object or JSON string (if object, will stringify)
 * - ResponseHandler (optional): legacy callback function that accepts one arg (responseText)
 *
 * Returns a Promise that resolves to response text.
 * If ResponseHandler is provided, it will be called with the response text as well.
 */
export function callApi(method, urlPath, body = null, ResponseHandler = undefined) {
  const url = urlPath.startsWith("http") ? urlPath : baseUrl + urlPath;
  const headers = { "Content-Type": "application/json" };

  const token = getSession("csrid");
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const opts = { method, headers };
  if (method !== "GET" && method !== "DELETE" && body !== null) {
    opts.body = typeof body === "string" ? body : JSON.stringify(body);
  }

  const p = fetch(url, opts)
    .then(async resp => {
      const text = await resp.text().catch(() => "");
      if (!resp.ok) {
        const err = new Error(`${resp.status} ${resp.statusText}`);
        err.status = resp.status;
        err.body = text;
        throw err;
      }
      return text;
    });

  // If a legacy callback is passed, keep older behavior:
  if (typeof ResponseHandler === "function") {
    p.then(responseText => {
      try {
        ResponseHandler(responseText);
      } catch (e) {
        // If the old handler throws, at least don't break.
        console.error("ResponseHandler error:", e);
      }
    }).catch(err => {
      // older behavior: show alert on error (your previous api.js did alert(error))
      alert(err);
    });
    // also return the promise so modern usage still works
    return p;
  }

  // Modern usage (no callback): return the promise
  return p;
}
