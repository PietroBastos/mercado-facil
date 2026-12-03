// Tira os espaços das pontas e troca espaços repetidos por um só
// Ex: " Mercado Central " vira "Mercado Central"
export function limparTexto(valor: unknown): string {
    return String(valor ?? '').trim().replace(/\s+/g, ' ');
}
// Limpa o texto da busca, tirando símbolos que confundem o banco
export function limparBusca(valor: unknown): string {
    return limparTexto(valor).replace(/[,()%*\\]/g, '');
}
// Converte o id que vem na URL em número
// Devolve null se não for um número inteiro positivo
export function lerId(valor: unknown): number | null {
    const id = Number(valor);
    if (!Number.isInteger(id) || id <= 0) {
        return null;
        }    return id;
}


// Converte o preço digitado em número com 2 casas
// Aceita "8,49" e "8.49". Devolve null se não for válido
export function lerPreco(valor: unknown): number | null {
    const preco = Number(String(valor ?? '').replace(',', '.'));
    if (!Number.isFinite(preco) || preco <= 0 || preco > 100000) {
        return null;
    }
    return Math.round(preco * 100) / 100;
}
// Data de hoje no horário de Brasília, no formato AAAA-MM-DD
export function hoje(): string {
    return new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
}
// Confere se o texto é uma data real no formato AAAA-MM-DD
// Devolve null se não for (ex: "2026-02-30" ou "09/11/2026")
export function lerData(valor: unknown): string | null {
    const texto = String(valor ?? '').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) {
        return null;
    }
    const data = new Date(`${texto}T00:00:00Z`);
    if (Number.isNaN(data.getTime()) || data.toISOString().slice(0, 10) !== texto) {
        return null;
    }
    return texto;
}