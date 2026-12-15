import type { Session } from "../types";

const API = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

export const asset = (photo?: string) =>
  photo?.startsWith("http") ? photo : `${API.replace(/\/api\/?$/, "")}${photo || ""}`;

export function getStored(): Session | null {
  const stored = localStorage.getItem("stayora_session");
  if (!stored) return null;
  try {
    const value: unknown = JSON.parse(stored);
    if (
      typeof value === "object" &&
      value !== null &&
      "token" in value &&
      typeof value.token === "string" &&
      "user" in value &&
      typeof value.user === "object" &&
      value.user !== null &&
      "id" in value.user &&
      typeof value.user.id === "string" &&
      "userType" in value.user &&
      (value.user.userType === "guest" || value.user.userType === "host")
    ) {
      return value as Session;
    }
    console.warn("Ignoring malformed Stayora session stored in this browser");
  } catch (error) {
    console.error("Could not parse the Stayora session stored in this browser", error);
  }
  localStorage.removeItem("stayora_session");
  return null;
}

type RequestOptions = Omit<RequestInit, "headers"> & {
  headers?: Record<string, string>;
};

export async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const session = getStored();
  const isForm = options.body instanceof FormData;
  const headers = {
    ...(!isForm && options.body ? { "Content-Type": "application/json" } : {}),
    ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {}),
    ...options.headers,
  };
  const response = await fetch(`${API}${path}`, { ...options, headers });
  const data: unknown = await response.json();
  if (!response.ok) {
    const message =
      typeof data === "object" && data !== null && "message" in data
        ? String(data.message)
        : "Something went wrong";
    throw new Error(message);
  }
  return data as T;
}
