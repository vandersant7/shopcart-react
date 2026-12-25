import { beforeEach, describe, expect, it } from "vitest";
import { isProduct, readStoredArray } from "./storage";

describe("persistência", () => {
  beforeEach(() => window.localStorage.clear());

  it("ignora conteúdo inválido salvo no navegador", () => {
    window.localStorage.setItem("teste", "{invalido");
    expect(readStoredArray("teste", isProduct)).toEqual([]);
    window.localStorage.setItem("teste", JSON.stringify([{ id: "x" }]));
    expect(readStoredArray("teste", isProduct)).toEqual([]);
  });
});
