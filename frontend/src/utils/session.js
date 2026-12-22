// The API has no "current user" endpoint, so identity comes from the JWT claims.
export function readSession() {
  const token = localStorage.getItem("token");
  if (!token) return null;
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(part), (c) => c.charCodeAt(0));
    const claims = JSON.parse(new TextDecoder().decode(bytes));
    if (claims.exp * 1000 <= Date.now()) return null;
    return { username: claims.username, isAdmin: claims.role === "ADMIN" };
  } catch {
    return null;
  }
}

export function clearSession() {
  // username and profile_name were written by the previous UI
  ["token", "username", "profile_name"].forEach((k) => localStorage.removeItem(k));
}
