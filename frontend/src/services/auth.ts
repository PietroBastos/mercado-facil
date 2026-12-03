import { api, salvarToken } from './api';
// Formato do usuário, igual ao que o backend devolve
export type Usuario = {
    id: string;
    nome: string;
    email: string;
};
// Formato da resposta da rota /api/auth/login (Passo 4)
type RespostaLogin = {
    token: string;
    expira_em: number;
    usuario: Usuario;
};

// Faz o login e guarda o token na "gaveta" do navegador
export async function entrar(email: string, senha: string): Promise<Usuario> {
    const resposta = await api<RespostaLogin>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, senha }),
    });
    salvarToken(resposta.token);
    return resposta.usuario;
    
} // Cria a conta e, se der certo, já faz o login
export async function cadastrar(nome: string, email: string, senha: string): Promise<Usuario> {
    await api('/auth/cadastro', {
        method: 'POST',
        body: JSON.stringify({ nome, email, senha }),
    });
    return entrar(email, senha);
} // Pergunta ao backend quem é o dono do token(rota protegida / eu)
export function buscarUsuarioLogado(): Promise<Usuario> {
    return api<Usuario>('/auth/eu');
}