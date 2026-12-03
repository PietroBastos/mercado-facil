import { useState, type SubmitEvent } from 'react';
import { CampoTexto } from './CampoTexto';
import type { Mercado, Produto } from '../services/catalogo';
import { lancarPreco } from '../services/precos';
import { formatarData, formatarDinheiro, hoje } from '../utils/formato';
type Props = {
    mercado: Mercado;
    produto: Produto;
    aoLancar: () => void;
};
export function FormPreco({ mercado, produto, aoLancar }: Props) {
    const [preco, setPreco] = useState('');
    const [data, setData] = useState(hoje());
    const [erro, setErro] = useState('');
    const [sucesso, setSucesso] = useState('');
    const [enviando, setEnviando] = useState(false);
    async function aoEnviar(evento: SubmitEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErro('');
        setSucesso('');
        setEnviando(true);
        try {
            const lancado = await lancarPreco({
                produtoId: produto.id,
                mercadoId: mercado.id,
                preco,
                data,
            });
            const valor = formatarDinheiro(Number(lancado.preco));
            setSucesso(`Preço de ${valor} lançado para ${formatarData(lancado.data_registro)}!`);
            setPreco('');
            aoLancar(); // avisa a página: "tem preço novo, atualize o histórico"
        } catch (e) {
            setErro((e as Error).message);
        } finally {
            setEnviando(false);
        }
    }

    return (
        <form className="formulario" onSubmit={aoEnviar}>
            <p>
                Viu o preço no <strong>{mercado.nome}</strong>? Lance aqui:
            </p>
            <div className="lado-a-lado">
                <CampoTexto rotulo="Preço (R$)" valor={preco} aoMudar={setPreco} dica="Ex: 8,49" />
                {/* Campo de data do navegador: já vem com calendário */}
                <label className="campo">
                    <span>Data</span>
                    <input
                        type="date"
                        value={data}
                        max={hoje()}
                        onChange={(evento) => setData(evento.target.value)}
                        required
                    />
                </label>
            </div>
            {erro && <p className="erro" role="alert">{erro}</p>}
            {sucesso && <p className="sucesso" role="status">{sucesso}</p>}
            <button type="submit" disabled={enviando}>
                {enviando ? 'Lançando...' : 'Lançar preço'}
            </button>
        </form>
    );
}

