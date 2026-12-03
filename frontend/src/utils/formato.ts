// 8.49 -> "R$ 8,49"
export function formatarDinheiro(valor: number): string {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
}
// "2026-10-05" -> "05/10/2026"
// Atenção: NÃO use new Date("2026-10-05") aqui. Veja a explicação na apostila!
export function formatarData(data: string): string {
    const [ano, mes, dia] = data.split('-');
    return `${dia}/${mes}/${ano}`;
}
// A data de hoje no formato do banco: "2026-11-23"
export function hoje(): string {
    const agora = new Date();
    const ano = agora.getFullYear();
    const mes = String(agora.getMonth() + 1).padStart(2, '0'); // janeiro é 0!
    const dia = String(agora.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
}

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov',
    'dez'];
// "2026-10" -> "out/26" (sem new Date, para fugir do fuso horário!)
export function formatarMes(anoMes: string): string {
    const [ano, mes] = anoMes.split('-');
    return `${MESES[Number(mes) - 1]}/${ano.slice(2)}`;
}

