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
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    body?: any;
  } = {},
) {
  const isFormData = options.body instanceof FormData;

  const headers: Record<string, string> = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...options.headers,
  };

  const fullUrl = `${process.env.NEXT_PUBLIC_API_URL}${url}`;

  let res = await fetch(fullUrl, {
    ...options,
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
      handleAuthFailure();
      console.log("Refresh Res from HTTP Wrapper: ", refreshRes);
      throw new Error("Session Expired");
    }

    res = await fetch(fullUrl, {
      ...options,
      headers,
      credentials: "include",
    });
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
    window.location.href = "/login";
  }
}
