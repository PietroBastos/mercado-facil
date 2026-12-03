import { useState } from 'react';
import { useBusca } from '../hooks/useBusca';
// O <T> deixa a caixa servir para mercados, produtos ou qualquer coisa com id
type Props<T> = {
    rotulo: string;
    exemplo: string;
    buscar: (texto: string) => Promise<T[]>;
    descrever: (item: T) => { titulo: string; detalhe: string };
    aoEscolher: (item: T) => void;
};
export function CaixaBusca<T extends { id: number }>({
    rotulo,
    exemplo,
    buscar,
    descrever,
    aoEscolher,
}: Props<T>) {
    const [texto, setTexto] = useState('');
    const { resultados, procurando, erro } = useBusca(texto, buscar);
    const digitou = texto.trim() !== '';
    const nadaEncontrado = digitou && !procurando && !erro && resultados.length === 0;
    return (
        <div>
            <label className="campo">
                <span>{rotulo}</span>
                <input
                    type="search"
                    value={texto}
                    placeholder={exemplo}
                    onChange={(evento) => setTexto(evento.target.value)}
                />
            </label>
            {procurando && <p className="suave">Procurando...</p>}
            {erro && <p className="erro" role="alert">{erro}</p>}
            {nadaEncontrado && <p className="suave">Nada encontrado com "{texto.trim()}".</p>}
            {digitou && (
                <ul className="lista opcoes">
                    {resultados.map((item) => {
                        const { titulo, detalhe } = descrever(item);
                        return (
                            <li key={item.id}>
                                <button type="button" onClick={() => aoEscolher(item)}>
                                    <strong>{titulo}</strong>
                                    <span className="suave">{detalhe}</span>
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}