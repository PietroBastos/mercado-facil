// Endereço do backend, lido do arquivo .env
const URL_API = import.meta.env.VITE_API_URL;
// Nome da "gaveta" do navegador onde o token fica guardado
const CHAVE_TOKEN = 'mercado-facil-token';
export function salvarToken(token: string) {
    localStorage.setItem(CHAVE_TOKEN, token);
}
export function lerToken(): string | null {
    return localStorage.getItem(CHAVE_TOKEN);
}
export function apagarToken() {
    localStorage.removeItem(CHAVE_TOKEN);
}

// Um erro que carrega junto o status HTTP (400, 401, 404...)
export class ErroApi extends Error {
    status: number;
    constructor(mensagem: string, status: number) {
        super(mensagem);
        this.status = status;
    }
}

// Faz uma requisição ao backend e devolve a resposta já convertida
// O <T> é o tipo do que vai voltar: quem chama a função é que diz
export async function api<T>(caminho: string, opcoes: RequestInit = {}): Promise<T> {
    const token = lerToken();
    let resposta: Response;
    try {
        resposta = await fetch(`${URL_API}${caminho}`, {
            ...opcoes,
            headers: {
                'Content-Type': 'application/json',
                // Se tiver token, manda junto. Se não tiver, não manda nada
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
        });
    } catch {
        // O fetch só cai aqui quando nem chegou ao servidor
        throw new ErroApi('Não consegui falar com o servidor. Ele está ligado?', 0);
    }
    // Lê o JSON da resposta (se não for JSON, fica null)
    const corpo = await resposta.json().catch(() => null);
    if (!resposta.ok) {
        // 401 = token vencido ou inválido: joga fora
        if (resposta.status === 401) {
            apagarToken();
        }
        throw new ErroApi(corpo?.erro ?? 'Erro inesperado no servidor.', resposta.status);
    }
    return corpo as T;
}