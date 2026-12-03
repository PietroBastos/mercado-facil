type Props = {
    titulo: string;
    detalhe: string;
    aoTrocar: () => void;
};
// Mostra o item que o usuário escolheu, com o botão para trocar
export function Escolhido({ titulo, detalhe, aoTrocar }: Props) {
    return (
        <div className="escolhido">
            <div>
                <strong>{titulo}</strong>
                <br />
                <span className="suave">{detalhe}</span>
            </div>
            <button type="button" className="botao-secundario" onClick={aoTrocar}>
                Trocar
            </button>
        </div>
    );
}