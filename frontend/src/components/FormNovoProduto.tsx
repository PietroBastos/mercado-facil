import { useState, type SubmitEvent } from 'react';
import { CampoTexto } from './CampoTexto';
import { criarProduto, type Produto } from '../services/catalogo';
// As mesmas unidades que o backend aceita (Passo 5)
const UNIDADES = ['kg', 'g', 'L', 'ml', 'un'];
type Props = {
    aoCriar: (produto: Produto) => void;
    aoCancelar: () => void;
};
export function FormNovoProduto({ aoCriar, aoCancelar }: Props) {
    const [descricao, setDescricao] = useState('');
    const [marca, setMarca] = useState('');
    const [tamanho, setTamanho] = useState('');
    const [unidade, setUnidade] = useState('kg');
    const [categoria, setCategoria] = useState('');
    const [erro, setErro] = useState('');
    const [enviando, setEnviando] = useState(false);
    async function aoEnviar(evento: SubmitEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErro('');
        setEnviando(true);
        try {
            const novo = await criarProduto({ descricao, marca, tamanho, unidade, categoria });
            aoCriar(novo);
        } catch (e) {
            setErro((e as Error).message);
        } finally {
            setEnviando(false);
        }
    }
    return (
        <form className="formulario" onSubmit={aoEnviar}>
            <CampoTexto
                rotulo="Descrição"
                valor={descricao}
                aoMudar={setDescricao}
                minimo={2}
                dica="Ex: Arroz tipo 1, Leite integral"
            />
            <CampoTexto rotulo="Marca" valor={marca} aoMudar={setMarca} />
            <CampoTexto
                rotulo="Tamanho da embalagem"
                valor={tamanho}
                aoMudar={setTamanho}
                dica="Só o número. Ex: 5 ou 1,5"
            />
            {/* Lista de opções: também é um campo controlado */}
            <label className="campo">
                <span>Unidade</span>
                <select value={unidade} onChange={(evento) => setUnidade(evento.target.value)}>
                    {UNIDADES.map((u) => (
                        <option key={u} value={u}>
                            {u}
                        </option>
                    ))}
                </select>
            </label>
            <CampoTexto
                rotulo="Categoria"
                valor={categoria}
                aoMudar={setCategoria}
                opcional
                dica="Ex: Grãos, Limpeza, Bebidas"
            />
            {erro && <p className="erro" role="alert">{erro}</p>}
            <div className="botoes">
                <button type="submit" disabled={enviando}>
                    {enviando ? 'Salvando...' : 'Salvar produto'}
                </button>
                <button type="button" className="botao-secundario" onClick={aoCancelar}>
                    Cancelar
                </button>
            </div>
        </form>
    );
}