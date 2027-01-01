import { afterEach, describe, expect, it, vi } from "vitest";
import { apiRequest, ApiRequestError } from "./api";

describe("apiRequest", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("envia credenciais e cabeçalho do cliente", async () => {
    const fetchMock = vi.fn(async () =>
      Response.json({ user: { id: "1" } }, { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await apiRequest("/api/auth/me");

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/auth/me",
      expect.objectContaining({
        credentials: "include",
        headers: expect.objectContaining({
          "x-shopcart-client": "web",
        }),
      }),
    );
  });

  it("converte o erro padronizado da API", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json(
          {
            error: {
              code: "invalid_credentials",
              message: "E-mail ou senha inválidos.",
            },
          },
          { status: 401 },
        ),
      ),
    );

    await expect(apiRequest("/api/auth/login")).rejects.toMatchObject({
      status: 401,
      code: "invalid_credentials",
      message: "E-mail ou senha inválidos.",
    } satisfies Partial<ApiRequestError>);
  });
});
