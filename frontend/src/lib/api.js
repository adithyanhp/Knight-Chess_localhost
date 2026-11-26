import { readStorage, writeStorage } from "./storage";
const BASE = import.meta.env.VITE_API_URL || "/api";
export async function api(path, options = {}) {
  const { timeoutMs = 8000, ...requestOptions } = options;
  const token = readStorage("token", "");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(BASE + path, {
      ...requestOptions,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Token ${token}` } : {}),
        ...options.headers,
      },
    });
    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(
        "The Django server is not connected. Run the included Docker setup to enable accounts and online rooms.",
      );
    }
    if (!response.ok)
      throw new Error(
        data.error ||
          data.detail ||
          Object.values(data).flat().join(" ") ||
          "Request failed",
      );
    return data;
  } catch (e) {
    if (e.name === "AbortError")
      throw new Error(
        "The server did not respond. Check your Django connection.",
      );
    throw e;
  } finally {
    clearTimeout(timeout);
  }
}
export async function authenticate(mode, username, password) {
  const data = await api("/auth/" + mode, {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
  writeStorage("token", data.token);
  return data;
}
