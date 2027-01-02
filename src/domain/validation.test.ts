import { describe, expect, it } from "vitest";
import { validateLogin, validateRegister } from "./auth";
import { emptyCheckoutForm, formatCep, validateCheckout } from "./checkout";

describe("validações", () => {
  it("valida login e cadastro", () => {
    expect(validateLogin({ email: "invalido", password: "" })).toEqual({
      email: "Informe um e-mail válido.",
      password: "Informe sua senha.",
    });
    expect(
      validateRegister({
        name: "Evandro",
        email: "evandro@teste.com",
        password: "12345678",
      }),
    ).toEqual({});
  });

  it("formata e valida CEP e endereço", () => {
    expect(formatCep("40000000")).toBe("40000-000");
    expect(validateCheckout(emptyCheckoutForm)).toMatchObject({
      nome: expect.any(String),
      cep: expect.any(String),
      uf: expect.any(String),
    });
    expect(
      validateCheckout({
        nome: "Evandro Santos",
        endereco: "Rua Exemplo",
        numero: "123",
        complemento: "",
        cidade: "Salvador",
        uf: "BA",
        cep: "40000-000",
      }),
    ).toEqual({});
  });
});
