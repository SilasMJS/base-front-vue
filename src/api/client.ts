// Cliente HTTP único do projeto: todas as chamadas à API passam por aqui.

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

interface Opcoes {
  obterToken: () => string | null;
  aoNaoAutorizado: () => void;
}

const opcoes: Opcoes = {
  obterToken: () => (typeof localStorage !== "undefined" ? localStorage.getItem("token") : null),
  aoNaoAutorizado: () => {},
};

/** Define como pegar o token e o que fazer quando a API responde 401 (sessão expirada). */
export function configurarCliente(novas: Partial<Opcoes>) {
  Object.assign(opcoes, novas);
}

interface Requisicao {
  metodo?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  corpo?: unknown;
  /** Envia como formulário (usado no login OAuth2). */
  formulario?: Record<string, string>;
}

export function mensagemDeErro(dados: unknown, padrao: string): string {
  const detalhe = (dados as { detail?: unknown } | null)?.detail;
  if (typeof detalhe === "string") return detalhe;
  if (Array.isArray(detalhe)) {
    // Erros de validação do FastAPI: [{ msg: "..." }, ...]
    return detalhe.map((d) => (d as { msg?: string }).msg ?? "Dado inválido").join(" ");
  }
  return padrao;
}

export async function requisicao<T>(caminho: string, req: Requisicao = {}): Promise<T> {
  const headers: Record<string, string> = {};
  const token = opcoes.obterToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let body: BodyInit | undefined;
  if (req.formulario) {
    body = new URLSearchParams(req.formulario);
  } else if (req.corpo !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(req.corpo);
  }

  let resposta: Response;
  try {
    resposta = await fetch(`${BASE_URL}${caminho}`, { method: req.metodo ?? "GET", headers, body });
  } catch {
    throw new ApiError(0, "Não foi possível conectar ao servidor.");
  }

  if (resposta.status === 204) return undefined as T;
  const dados = await resposta.json().catch(() => null);

  if (!resposta.ok) {
    if (resposta.status === 401 && token) opcoes.aoNaoAutorizado();
    throw new ApiError(resposta.status, mensagemDeErro(dados, "Algo deu errado. Tente novamente."));
  }
  return dados as T;
}
