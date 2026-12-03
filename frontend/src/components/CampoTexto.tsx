// Tudo o que o campo precisa receber de quem o usa
type Props = {
    rotulo: string;
    valor: string;
    aoMudar: (valor: string) => void;
    tipo?: 'text' | 'email' | 'password';
    minimo?: number;
    dica?: string;
    autoComplete?: string;
    opcional?: boolean; // NOVO
};
// Um campo de formulário: o texto do rótulo + a caixa para digitar
export function CampoTexto({
    rotulo,
    valor,
    aoMudar,
    tipo = 'text',
    minimo,
    dica,
    autoComplete,
    opcional = false, // NOVO
}: Props) {
    return (
        <label className="campo">
           <span>
                {rotulo} {opcional && <small className="suave">(opcional)</small>}
           </span>


            <input
                type={tipo}
                value={valor}
                onChange={(evento) => aoMudar(evento.target.value)}
                minLength={minimo}
                autoComplete={autoComplete}
                required={!opcional}
            />
            {dica && <small className="suave">{dica}</small>}
        </label>
    );
}