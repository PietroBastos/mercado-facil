import { useState, type SubmitEvent } from 'react';
import { CampoTexto } from './CampoTexto';
import { criarMercado, type Mercado } from '../services/catalogo';
type Props = {
    aoCriar: (mercado: Mercado) => void;
    aoCancelar: () => void;
};
export function FormNovoMercado({ aoCriar, aoCancelar }: Props) {
    const [nome, setNome] = useState('');
    const [endereco, setEndereco] = useState('');
    const [cidade, setCidade] = useState('');
    const [erro, setErro] = useState('');
    const [enviando, setEnviando] = useState(false);
    async function aoEnviar(evento: SubmitEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErro('');
        setEnviando(true);
        try {
            const novo = await criarMercado({ nome, endereco, cidade });
            aoCriar(novo); // avisa a página: "o mercado novo é este"
        } catch (e) {
            setErro((e as Error).message);
        } finally {
            setEnviando(false);
        }
    }
    return (
        <form className="formulario" onSubmit={aoEnviar}>
            <CampoTexto rotulo="Nome do mercado" valor={nome} aoMudar={setNome} minimo={2} />
            <CampoTexto rotulo="Endereço" valor={endereco} aoMudar={setEndereco} opcional />
            <CampoTexto rotulo="Cidade" valor={cidade} aoMudar={setCidade} minimo={2} />
            {erro && <p className="erro" role="alert">{erro}</p>}
            <div className="botoes">
                <button type="submit" disabled={enviando}>
                    {enviando ? 'Salvando...' : 'Salvar mercado'}
                </button>
                <button type="button" className="botao-secundario" onClick={aoCancelar}>
                    Cancelar
                </button>
            </div>
        </form>
    );
}