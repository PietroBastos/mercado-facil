import { api } from './api';
// Formatos que o backend devolve (Passo 5)
export type Mercado = {
    id: number;
    nome: string;
    endereco: string | null;
    cidade: string;
};
export type Produto = {
    id: number;
    descricao: string;
    marca: string;
    tamanho: number;
    unidade: string;
    categoria: string | null;
};
// ---------- Buscas ----------
export function buscarMercados(texto: string): Promise<Mercado[]> {
    return api<Mercado[]>(`/mercados?busca=${encodeURIComponent(texto)}`);
}
export function buscarProdutos(texto: string): Promise<Produto[]> {
    return api<Produto[]>(`/produtos?busca=${encodeURIComponent(texto)}`);
}

// ---------- Cadastros ----------
export type NovoMercado = {
    nome: string;
    endereco: string;
    cidade: string;
};
export function criarMercado(dados: NovoMercado): Promise<Mercado> {
    return api<Mercado>('/mercados', {
        method: 'POST',
        body: JSON.stringify(dados),
    });
}
export type NovoProduto = {
    descricao: string;
    marca: string;
    tamanho: string;
    unidade: string;
    categoria: string;
};
export function criarProduto(dados: NovoProduto): Promise<Produto> {
    return api<Produto>('/produtos', {
        method: 'POST',
        body: JSON.stringify(dados),
    });
}
// ---------- Textos para mostrar na tela ----------
// 1.6 kg -> "1,6 kg"
export function formatarTamanho(produto: Produto): string {
    return `${String(produto.tamanho).replace('.', ',')} ${produto.unidade}`;
}
export function descreverMercado(mercado: Mercado) {
    return {
        titulo: mercado.nome,
        detalhe: mercado.endereco ? `${mercado.endereco} · ${mercado.cidade}` : mercado.cidade,
    };
}
export function descreverProduto(produto: Produto) {
    return {
        titulo: `${produto.descricao} ${produto.marca}`,
        detalhe: formatarTamanho(produto),
    };
}