import { useEffect, useState } from 'react';
import {
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { buscarHistorico, type RegistroPreco } from '../services/precos';
import { formatarDinheiro, formatarMes } from '../utils/formato';
type Props = {
    produtoId: number;
    mercadoId: number;
    versao: number;
};
type Resposta = {
    chave: string;
    registros: RegistroPreco[];
    erro: string;
};
// Um ponto do gráfico: um mês, com as duas linhas
type PontoGrafico = {
    mes: string;
    esteMercado: number | null;
    media: number | null;
};

// Média de uma lista de números, arredondada nos centavos
function media(valores: number[]): number | null {
    if (valores.length === 0) {
        return null;
    }
    const soma = valores.reduce((total, valor) => total + valor, 0);
    return Math.round((soma / valores.length) * 100) / 100;
}
// Junta os preços por mês: "2026-10" -> todos os preços de outubro
function montarPontos(registros: RegistroPreco[], mercadoId: number): PontoGrafico[] {
    const porMes = new Map<string, { todos: number[]; deste: number[] }>();
    for (const registro of registros) {
        const mes = registro.data.slice(0, 7); // "2026-10-05" -> "2026-10"
        if (!porMes.has(mes)) {
            porMes.set(mes, { todos: [], deste: [] });
        }
        const grupo = porMes.get(mes)!;
        grupo.todos.push(registro.preco);
        if (registro.mercado_id === mercadoId) {
            grupo.deste.push(registro.preco);
        }
    }
    // O backend manda em ordem de data, então os meses já vêm em ordem
    return [...porMes.entries()].map(([mes, grupo]) => ({
        mes: formatarMes(mes),
        esteMercado: media(grupo.deste),
        media: media(grupo.todos),
    }));
}

export function GraficoEvolucao({ produtoId, mercadoId, versao }: Props) {
    const [resposta, setResposta] = useState<Resposta>({ chave: '', registros: [], erro: '' });
    const chave = `${produtoId}-${versao}`;
    useEffect(() => {
        let cancelado = false;
        async function carregar() {
            try {
                // Sem mercadoId: o histórico em TODOS os mercados
                const registros = await buscarHistorico(produtoId);
                if (!cancelado) {
                    setResposta({ chave, registros, erro: '' });
                }
            } catch (e) {
                if (!cancelado) {
                    setResposta({ chave, registros: [], erro: (e as Error).message });
                }
            }
        }
        carregar();
        return () => {
            cancelado = true;
        };
    }, [chave, produtoId]);
    const carregando = resposta.chave !== chave;
    const pontos = montarPontos(resposta.registros, mercadoId);

    return (
        <div className="secao-precos">
            <h3>Evolução do preço</h3>
            {carregando && <p className="suave">Carregando...</p>}
            {!carregando && resposta.erro && <p className="erro" role="alert">{resposta.erro}</p>}
            {!carregando && !resposta.erro && pontos.length < 2 && (
                <p className="suave">O gráfico aparece quando houver preços de pelo menos dois meses.</p>
            )}
            {!carregando && pontos.length >= 2 && (
                <div className="grafico">
                    <ResponsiveContainer width="100%" height={280}>
                        <LineChart data={pontos} margin={{ top: 8, right: 16, bottom: 0, left: 8 }}>
                            <CartesianGrid stroke="#dde1e6" vertical={false} />
                            <XAxis dataKey="mes" />
                            <YAxis
                                width={84}
                                domain={['auto', 'auto']}
                                tickFormatter={(valor) => formatarDinheiro(Number(valor))}
                            />
                            <Tooltip itemSorter="dataKey" formatter={(valor) =>

                                formatarDinheiro(Number(valor))} />
                            <Legend itemSorter="dataKey" />
                            <Line
                                type="linear"
                                dataKey="esteMercado"
                                name="Neste mercado"
                                stroke="#1f7a4d"
                                strokeWidth={3}
                                connectNulls
                            />
                            <Line
                                type="linear"
                                dataKey="media"
                                name="Média dos mercados"
                                stroke="#8a929c"
                                strokeWidth={2}
                                strokeDasharray="6 4"
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            )}
        </div>
    );
}