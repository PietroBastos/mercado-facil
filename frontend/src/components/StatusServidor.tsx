import { useEffect, useState } from 'react';
import { api } from '../services/api';
// Formato da resposta da rota /api/saude
type Saude = {
    status: string;
    mensagem: string;
};
export function StatusServidor() {
    const [situacao, setSituacao] = useState<'carregando' | 'ok' | 'erro'>('carregando');
    const [mensagem, setMensagem] = useState('');
    // Roda UMA vez, quando o componente aparece na tela
    useEffect(() => {
        async function verificar() {
            try {
                const dados = await api<Saude>('/saude');
                setSituacao('ok');
                setMensagem(dados.mensagem);
            } catch (erro) {
                setSituacao('erro');
                setMensagem((erro as Error).message);
            }
        }
        verificar();
    }, []);
    if (situacao === 'carregando') {
        return <p className="suave">⏳ Verificando o servidor...</p>;
    }
    return (
        <p className={situacao === 'ok' ? 'suave' : 'erro'}>
            {situacao === 'ok' ? '✅' : '❌'} {mensagem}
        </p>
    );
}