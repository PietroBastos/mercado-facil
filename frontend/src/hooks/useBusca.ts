import { useEffect, useState } from 'react';
// Quanto tempo esperar depois da última tecla (em milissegundos)
const ESPERA_MS = 400;
// A última resposta do backend, e para qual texto ela é
type Resposta<T> = {
    texto: string;
    itens: T[];
    erro: string;
};
// Hook próprio: procura no backend enquanto o usuário digita
export function useBusca<T>(texto: string, buscar: (texto: string) => Promise<T[]>) {
    const [resposta, setResposta] = useState<Resposta<T>>({ texto: '', itens: [], erro: '' });
    const textoLimpo = texto.trim();
    useEffect(() => {
        // Sem texto, não procura nada
        if (!textoLimpo) {
            return;
        }
        let cancelado = false;
        // Só procura quando o usuário para de digitar
        const temporizador = setTimeout(async () => {
            try {
                const itens = await buscar(textoLimpo);
                if (!cancelado) {
                    setResposta({ texto: textoLimpo, itens, erro: '' });
                }
            } catch (erro) {
                if (!cancelado) {
                    setResposta({ texto: textoLimpo, itens: [], erro: (erro as Error).message });
                }
            }
        }, ESPERA_MS);
        // "Limpeza": roda quando o texto muda de novo, antes da próxima busca
        return () => {
            cancelado = true;
            clearTimeout(temporizador);
        };
    }, [textoLimpo, buscar]);
    if (!textoLimpo) {
        return { resultados: [], procurando: false, erro: '' };
    }
    // A resposta que temos é deste texto, ou de um texto antigo?
    const emDia = resposta.texto === textoLimpo;
    return {
        resultados: resposta.itens,
        procurando: !emDia,
        erro: emDia ? resposta.erro : '',
    };
}