export interface ApiResponse<T> {
  statusCode: number;
  data: T;
  message: string;
}

export async function http<T>(
  url: string,
  options: {
    method?: string;
    headers?: Record<string, string>;
    authFailure?: "redirect" | "ignore";
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    body?: any;
  } = {},
) {
  const { authFailure = "redirect", ...requestOptions } = options;
  const isFormData = requestOptions.body instanceof FormData;

  const headers: Record<string, string> = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...requestOptions.headers,
  };

  const fullUrl = `${process.env.NEXT_PUBLIC_API_URL}${url}`;

  let res = await fetch(fullUrl, {
    ...requestOptions,
    headers,
    credentials: "include",
  });

  if (res.status === 401) {
    const refreshRes = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`,
      {
        method: "POST",
        credentials: "include",
      },
    );

    if (!refreshRes.ok) {
      if (authFailure === "redirect") {
        handleAuthFailure();
      }
      console.log("Refresh Res from HTTP Wrapper: ", refreshRes);
      throw new Error("Session Expired");
    }

    res = await fetch(fullUrl, {
      ...requestOptions,
      headers,
      credentials: "include",
    });
  }

  if (!res.ok) {
    const body = (await res.json()) as { message?: string };
    throw new Error(
      body.message || `Request failed with status ${res.status}`,
    );
  }

  return res.json() as Promise<T>;
}

async function handleAuthFailure() {
  if (typeof window !== "undefined") {
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch (err) {
      console.error("Logout call failed:", err);
    }
    const currentPath = `${window.location.pathname}${window.location.search}`;
    const next = ["/login", "/register"].includes(window.location.pathname)
      ? ""
      : `?next=${encodeURIComponent(currentPath)}`;
    window.location.href = `/login${next}`;
  }
}
