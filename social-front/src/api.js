export const API = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/+$/, "");

let onSessionEnd = () => {};
export const setSessionEndHandler = (fn) => { onSessionEnd = fn; };

export const getAccess = () => localStorage.getItem("access");
export function setTokens(tokens) {
  if (tokens) {
    localStorage.setItem("access", tokens.accessToken);
    localStorage.setItem("refresh", tokens.refreshToken);
  } else {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
  }
}

// طلب تجديد واحد بس في نفس الوقت، لأن الـ refresh token بيتغير كل مرة
let refreshing = null;
function refreshTokens() {
  refreshing ??= request("/auth/refresh-token", {
    body: { refreshToken: localStorage.getItem("refresh") },
    auth: false,
  })
    .then(setTokens)
    .catch((error) => {
      if (error.status === 400 || error.status === 401) onSessionEnd();
      throw error;
    })
    .finally(() => { refreshing = null; });
  return refreshing;
}

export async function request(path, { method, body, auth = true, retried = false } = {}) {
  const isForm = body instanceof FormData;
  const headers = {};
  if (auth && getAccess()) headers.Authorization = `Bearer ${getAccess()}`;
  if (body && !isForm) headers["Content-Type"] = "application/json";

  let res;
  try {
    res = await fetch(API + path, {
      method: method || (body ? "POST" : "GET"),
      headers,
      body: isForm ? body : body && JSON.stringify(body),
      signal: AbortSignal.timeout(isForm ? 120000 : 20000),
    });
  } catch (error) {
    throw new Error(
      error.name === "TimeoutError"
        ? `السيرفر مردش في الوقت المتاح (${path})`
        : `مش قادر أوصل للسيرفر على ${API}`
    );
  }

  const json = await res.json().catch(() => ({}));

  if (res.status === 401 && auth && !retried && localStorage.getItem("refresh")) {
    await refreshTokens();
    return request(path, { method, body, auth, retried: true });
  }

  if (!res.ok) {
    const details = json.details?.map((d) => `${d.path?.join(".") || ""}: ${d.message}`).join("\n");
    const error = new Error(
      res.status === 429
        ? "طلبات كتير. السيرفر بيسمح بـ 40 طلب كل 10 دقايق."
        : details || json.extra || `خطأ ${res.status}`
    );
    error.status = res.status;
    throw error;
  }
  return json.data;
}

export async function uploadImages(files) {
  const form = new FormData();
  files.forEach((file) => form.append("images", file));
  const data = await request("/auth/upload-multiple", { body: form });
  return data.map((item) => item.url);
}
