export interface ApiErrorBody {
  code: string;
  message: string;
  fields?: Record<string, string>;
}

export class ApiRequestError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields: Record<string, string> | undefined;

  constructor(status: number, body: ApiErrorBody) {
    super(body.message);
    this.status = status;
    this.code = body.code;
    this.fields = body.fields;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseErrorBody(value: unknown): ApiErrorBody {
  if (isRecord(value) && isRecord(value.error)) {
    const { code, message, fields } = value.error;
    if (typeof code === "string" && typeof message === "string") {
      return {
        code,
        message,
        ...(isRecord(fields)
          ? {
              fields: Object.fromEntries(
                Object.entries(fields).filter(
                  (entry): entry is [string, string] =>
                    typeof entry[1] === "string",
                ),
              ),
            }
          : {}),
      };
    }
  }
  return {
    code: "unexpected_response",
    message: "Resposta inesperada do servidor. Tente novamente.",
  };
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        "x-shopcart-client": "web",
        ...init.headers,
      },
    });
  } catch {
    throw new ApiRequestError(0, {
      code: "network_error",
      message:
        "Não foi possível falar com o servidor. Confira sua conexão e tente novamente.",
    });
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiRequestError(response.status, parseErrorBody(body));
  }
  return body as T;
}
