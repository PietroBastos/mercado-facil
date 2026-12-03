import { useEffect, useState } from 'react';
import { buscarComparativo, type Comparativo as DadosComparativo } from '../services/precos';
import { formatarData, formatarDinheiro } from '../utils/formato';
type Props = {
    produtoId: number;
    mercadoId: number;
    cidade: string;
    versao: number;
};
type Resposta = {
    chave: string;
    dados: DadosComparativo | null;
    erro: string;
};
export function Comparativo({ produtoId, mercadoId, cidade, versao }: Props) {
    const [resposta, setResposta] = useState<Resposta>({ chave: '', dados: null, erro: '' });
    const chave = `${produtoId}-${cidade}-${versao}`;
    useEffect(() => {
        let cancelado = false;
        async function carregar() {
            try {
                const dados = await buscarComparativo(produtoId, cidade);
                if (!cancelado) {
                    setResposta({ chave, dados, erro: '' });
                }
            } catch (e) {
                if (!cancelado) {
                    setResposta({ chave, dados: null, erro: (e as Error).message });
                }
            }
        }
        carregar();
        return () => {
            cancelado = true;
        };
    }, [chave, produtoId, cidade]);
    const carregando = resposta.chave !== chave;
    const dados = resposta.dados;

    return (
        <div className="secao-precos">
            <h3>Onde está mais barato em {cidade}?</h3>
            {carregando && <p className="suave">Carregando...</p>}
            {!carregando && resposta.erro && <p className="erro" role="alert">{resposta.erro}</p>}
            {!carregando && dados && dados.total_mercados === 0 && (
                <p className="suave">Nenhum mercado de {cidade} tem preço deste produto ainda.</p>
            )}
            {!carregando && dados && dados.total_mercados > 0 && (
                <>
                    <div className="resumo">
                        <div>
                            <span className="suave">Mais barato agora</span>
                            <strong>{formatarDinheiro(dados.mercados[0].preco_atual)}</strong>
                            {dados.mais_barato}
                        </div>
                        <div>
                            <span className="suave">Economia possível</span>
                            <strong>{formatarDinheiro(dados.economia ?? 0)}</strong>
                            entre o mais barato e o mais caro
                        </div>
                    </div>
                    <table className="tabela">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Mercado</th>
                                <th className="num">Preço atual</th>
                                <th className="num">Desde</th>
                            </tr>
                        </thead>
                        <tbody>
                            {dados.mercados.map((linha, i) => {
                                const classes = [
                                    i === 0 ? 'mais-barato' : '',
                                    linha.mercado_id === mercadoId ? 'escolhido-aqui' : '',
                                ].join(' ');
                                return (
                                    <tr key={linha.mercado_id} className={classes}>
                                        <td>{i + 1}o</td>
                                        <td>
                                            {linha.mercado}
                                            {i === 0 && <span className="etiqueta verde">mais barato</span>}
                                            {linha.mercado_id === mercadoId && (
                                                <span className="etiqueta cinza">você escolheu</span>
                                            )}
                                        </td>
                                        <td className="num">{formatarDinheiro(linha.preco_atual)}</td>
                                        <td className="num">{formatarData(linha.data_atual)}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </>
            )}
        </div>
    );
}

