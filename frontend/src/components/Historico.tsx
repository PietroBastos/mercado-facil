import { useEffect, useState } from 'react';
import { buscarHistorico, type RegistroPreco } from '../services/precos';
import { formatarData, formatarDinheiro } from '../utils/formato';
type Props = {
    produtoId: number;
    mercadoId: number;
    versao: number;
};
// A última resposta do backend, e de qual histórico ela é
type Resposta = {
    chave: string;
    registros: RegistroPreco[];
    erro: string;
};
export function Historico({ produtoId, mercadoId, versao }: Props) {
    const [todos, setTodos] = useState(false);
    const [resposta, setResposta] = useState<Resposta>({ chave: '', registros: [], erro: '' });
    // Um "nome" para o histórico que queremos ver agora
    const chave = `${produtoId}-${todos ? 'todos' : mercadoId}-${versao}`;

    useEffect(() => {
        let cancelado = false;
        async function carregar() {
            try {
                const registros = await buscarHistorico(produtoId, todos ? undefined : mercadoId);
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
    }, [chave, produtoId, mercadoId, todos]);
    const carregando = resposta.chave !== chave;
    // O backend manda do mais antigo para o mais novo. Na tabela, o mais novo vem primeiro
    const linhas = [...resposta.registros].reverse();
    const ultimo = linhas[0];

    return (
    <div className="historico">
        <div className="bloco-topo">
            <h3>Histórico de preços</h3>
            <div className="alternar">
                <button type="button" aria-pressed={!todos} onClick={() => setTodos(false)}>
                    Neste mercado
                </button>
                <button type="button" aria-pressed={todos} onClick={() => setTodos(true)}>
                    Todos os mercados
                </button>
            </div>
        </div>

        {carregando && <p className="suave">Carregando...</p>}
        {!carregando && resposta.erro && <p className="erro" role="alert">{resposta.erro}</p>}
        {!carregando && !resposta.erro && linhas.length === 0 && (
            <p className="suave">Ainda não há preços registrados. Seja o primeiro a lançar!</p>
        )}
        {!carregando && !todos && ultimo && (
            <p className="ultimo-preco">
                Último preço: <strong>{formatarDinheiro(ultimo.preco)}</strong> em
                {formatarData(ultimo.data)}
            </p>
        )}

        {linhas.length > 0 && (
            <table className="tabela">
                <thead>
                    <tr>
                        <th>Data</th>
                        {todos && <th>Mercado</th>}
                        <th className="num">Preço</th>
                        {!todos && <th className="num">Variação</th>}
                    </tr>
                </thead>
                <tbody>
                    {linhas.map((registro, i) => (
                        <tr key={registro.id}>
                            <td>{formatarData(registro.data)}</td>
                            {todos && <td>{registro.mercado}</td>}
                            <td className="num">{formatarDinheiro(registro.preco)}</td>
                            {!todos && (
                                <td className="num">
                                    <Variacao atual={registro.preco} anterior={linhas[i + 1]?.preco} />
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        )}
    </div>
);
}

// Mostra quanto o preço mudou em relação ao registro anterior
function Variacao({ atual, anterior }: { atual: number; anterior?: number }) {
    if (anterior === undefined) {
        return <span className="suave">—</span>;
    }
    const percentual = ((atual - anterior) / anterior) * 100;
    if (Math.abs(percentual) < 0.05) {
        return <span className="suave">igual</span>;
    }
    const subiu = percentual > 0;
    const texto = Math.abs(percentual).toFixed(1).replace('.', ',');
    return (
        <span className={subiu ? 'sobe' : 'desce'}>
            {subiu ? '▲' : '▼'} {texto}%
        </span>
    );
}