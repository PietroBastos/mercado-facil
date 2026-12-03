import { api } from './api';
// Um preço do histórico (rota /api/precos/historico do Passo 6)
export type RegistroPreco = {
    id: number;
    data: string;
    preco: number;
    mercado_id: number;
    mercado: string;
    cidade: string;
};
// O que o backend devolve depois de lançar um preço (POST /api/precos)
export type PrecoLancado = {
    id: number;
    produto_id: number;
    mercado_id: number;
    preco: number;
    data_registro: string;
};

export type NovoPreco = {
    produtoId: number;
    mercadoId: number;
    preco: string;
    data: string;
};
export function lancarPreco(novo: NovoPreco): Promise<PrecoLancado> {
    return api<PrecoLancado>('/precos', {
        method: 'POST',
        // Os nomes que o backend espera são diferentes dos nossos
        body: JSON.stringify({
            produto_id: novo.produtoId,
            mercado_id: novo.mercadoId,
            preco: novo.preco,
            data_registro: novo.data,
        }),
    });
}
// Sem mercadoId: o histórico em todos os mercados
export function buscarHistorico(produtoId: number, mercadoId?: number): Promise<RegistroPreco[]> {
    let caminho = `/precos/historico?produto_id=${produtoId}`;
    if (mercadoId) {
        caminho += `&mercado_id=${mercadoId}`;
    }
    return api<RegistroPreco[]>(caminho);
}

// Uma linha do comparativo (rota /api/precos/comparativo do Passo 6)
export type LinhaComparativo = {
    mercado_id: number;
    mercado: string;
    cidade: string;
    preco_atual: number;
    data_atual: string;
    preco_anterior: number | null;
    variacao_percentual: number | null;
};
export type Comparativo = {
    produto_id: number;
    total_mercados: number;
    mais_barato?: string;
    mais_caro?: string;
    economia?: number;
    mercados: LinhaComparativo[];
};
export function buscarComparativo(produtoId: number, cidade: string): Promise<Comparativo> {
    return api<Comparativo>(
        `/precos/comparativo?produto_id=${produtoId}&cidade=${encodeURIComponent(cidade)}`
    );
}

