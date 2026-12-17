import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, configurarCliente, mensagemDeErro, requisicao } from "./client";

function respostaJson(dados: unknown, status = 200) {
  return new Response(JSON.stringify(dados), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("cliente da API", () => {
  const fetchFalso = vi.fn();
  const aoNaoAutorizado = vi.fn();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchFalso);
    configurarCliente({ obterToken: () => "abc123", aoNaoAutorizado });
  });
  afterEach(() => {
    fetchFalso.mockReset();
    aoNaoAutorizado.mockReset();
    vi.unstubAllGlobals();
  });

  it("envia o token no cabeçalho e devolve o JSON", async () => {
    fetchFalso.mockResolvedValue(respostaJson([{ id: 1 }]));
    const dados = await requisicao<{ id: number }[]>("/itens");
    expect(dados).toEqual([{ id: 1 }]);
    const [, init] = fetchFalso.mock.calls[0];
    expect(init.headers.Authorization).toBe("Bearer abc123");
  });

  it("envia o corpo como JSON", async () => {
    fetchFalso.mockResolvedValue(respostaJson({ id: 2 }, 201));
    await requisicao("/itens", { metodo: "POST", corpo: { titulo: "Teste" } });
    const [, init] = fetchFalso.mock.calls[0];
    expect(init.headers["Content-Type"]).toBe("application/json");
    expect(init.body).toBe(JSON.stringify({ titulo: "Teste" }));
  });

  it("devolve undefined quando a resposta é 204", async () => {
    fetchFalso.mockResolvedValue(new Response(null, { status: 204 }));
    expect(await requisicao("/itens/1", { metodo: "DELETE" })).toBeUndefined();
  });

  it("lança ApiError com a mensagem do servidor", async () => {
    fetchFalso.mockResolvedValue(respostaJson({ detail: "Item não encontrado." }, 404));
    await expect(requisicao("/itens/9")).rejects.toMatchObject({
      status: 404,
      message: "Item não encontrado.",
    });
  });

  it("avisa quando a sessão expira (401 com token)", async () => {
    fetchFalso.mockResolvedValue(respostaJson({ detail: "Token inválido." }, 401));
    await expect(requisicao("/auth/me")).rejects.toBeInstanceOf(ApiError);
    expect(aoNaoAutorizado).toHaveBeenCalledOnce();
  });

  it("explica quando não consegue conectar", async () => {
    fetchFalso.mockRejectedValue(new TypeError("falhou"));
    await expect(requisicao("/itens")).rejects.toMatchObject({ status: 0 });
  });
});

describe("mensagemDeErro", () => {
  it("junta erros de validação do FastAPI", () => {
    const dados = { detail: [{ msg: "Campo curto." }, { msg: "E-mail inválido." }] };
    expect(mensagemDeErro(dados, "padrão")).toBe("Campo curto. E-mail inválido.");
  });

  it("usa a mensagem padrão quando não há detalhe", () => {
    expect(mensagemDeErro(null, "padrão")).toBe("padrão");
  });
});
