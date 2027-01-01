import { describe, expect, it } from "vitest";
import {
  generateSessionToken,
  hashSessionToken,
} from "../src/services/sessionToken.js";
import { loginSchema, registerSchema } from "../src/validation/auth.js";

describe("validação e token de sessão", () => {
  it("normaliza e-mail e exige senha de pelo menos 8 caracteres", () => {
    const parsed = registerSchema.parse({
      name: "  Evandro  ",
      email: "  EVANDRO@Exemplo.com ",
      password: "senha-segura",
    });
    expect(parsed).toEqual({
      name: "Evandro",
      email: "evandro@exemplo.com",
      password: "senha-segura",
    });
    expect(
      registerSchema.safeParse({
        name: "Evandro",
        email: "evandro@exemplo.com",
        password: "curta",
      }).success,
    ).toBe(false);
    expect(
      loginSchema.safeParse({ email: "invalido", password: "x" }).success,
    ).toBe(false);
  });

  it("gera token opaco e guarda apenas o hash", () => {
    const token = generateSessionToken();
    const hash = hashSessionToken(token);
    expect(token.length).toBeGreaterThanOrEqual(40);
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
    expect(hash).not.toContain(token);
    expect(generateSessionToken()).not.toBe(token);
  });
});
