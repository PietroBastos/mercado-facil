import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { CaixaBusca } from '../components/CaixaBusca';
import { Comparativo } from '../components/Comparativo';
import { Escolhido } from '../components/Escolhido';
import { FormNovoMercado } from '../components/FormNovoMercado';
import { FormNovoProduto } from '../components/FormNovoProduto';
import { FormPreco } from '../components/FormPreco';
import { GraficoEvolucao } from '../components/GraficoEvolucao';
import { Historico } from '../components/Historico';
import { apagarToken, ErroApi } from '../services/api';
import { buscarUsuarioLogado } from '../services/auth';
import {
    buscarMercados,
    buscarProdutos,
    descreverMercado,
    descreverProduto,
    type Mercado,
    type Produto,
} from '../services/catalogo';
export function Principal() {
    const navigate = useNavigate();
    const [nome, setNome] = useState('');
    const [mercado, setMercado] = useState<Mercado | null>(null);
    const [produto, setProduto] = useState<Produto | null>(null);
    // Qual formulário de cadastro está aberto (ou nenhum)
    const [cadastrando, setCadastrando] = useState<'mercado' | 'produto' | null>(null);
    // Aumenta a cada preço lançado, para o histórico se atualizar
const [versao, setVersao] = useState(0);
    useEffect(() => {
        async function carregar() {
            try {
                const usuario = await buscarUsuarioLogado();
                setNome(usuario.nome);
            } catch (e) {
                if (e instanceof ErroApi && e.status === 401) {
                    navigate('/login');
                }
            }
        }
        carregar();
    }, [navigate]);
    function sair() {
        apagarToken();
        navigate('/login');
    }
    return (
        <main className="pagina">
            <header className="topo">
                <div>
                    <h1>🛒 Mercado Fácil</h1>
                    {nome && <p className="suave">Olá, {nome}!</p>}
                </div>
                <button onClick={sair}>Sair</button>
            </header>
            {/* ---------- 1. Mercado ---------- */}
            <section className="bloco">
                <div className="bloco-topo">
                    <h2>1. Em qual mercado?</h2>
                    {!mercado && cadastrando !== 'mercado' && (
                        <button className="botao-secundario" onClick={() => setCadastrando('mercado')}>
                            + Novo mercado
                        </button>
                    )}
                </div>
                {mercado && (
                    <Escolhido {...descreverMercado(mercado)} aoTrocar={() => setMercado(null)} />
                )}
                {!mercado && cadastrando === 'mercado' && (
                    <FormNovoMercado
                        aoCriar={(novo) => {
                            setMercado(novo);
                            setCadastrando(null);
                        }}
                        aoCancelar={() => setCadastrando(null)}
                    />
                )}
                {!mercado && cadastrando !== 'mercado' && (
                    <CaixaBusca
                        rotulo="Procure pelo nome"
                        exemplo="Ex: Central"
                        buscar={buscarMercados}
                        descrever={descreverMercado}
                        aoEscolher={setMercado}
                    />
                )}
            </section>
            {/* ---------- 2. Produto ---------- */}
            <section className="bloco">
                <div className="bloco-topo">
                    <h2>2. Qual produto?</h2>
                    {!produto && cadastrando !== 'produto' && (
                        <button className="botao-secundario" onClick={() => setCadastrando('produto')}>
                            + Novo produto
                        </button>
                    )}
                </div>
                {produto && (
                    <Escolhido {...descreverProduto(produto)} aoTrocar={() => setProduto(null)} />
                )}
                {!produto && cadastrando === 'produto' && (
                    <FormNovoProduto
                        aoCriar={(novo) => {
                            setProduto(novo);
                            setCadastrando(null);
                        }}
                        aoCancelar={() => setCadastrando(null)}
                    />
                )}
                {!produto && cadastrando !== 'produto' && (
                    <CaixaBusca
                        rotulo="Procure pela descrição ou marca"
                        exemplo="Ex: arroz, Itambé"
                        buscar={buscarProdutos}
                        descrever={descreverProduto}
                        aoEscolher={setProduto}
                    />
                )}
            </section>
            {/* ---------- 3. Preços ---------- */}
            {mercado && produto && (
                <section className="bloco">
                    <h2>3. Preços de {descreverProduto(produto).titulo}</h2>
                    <FormPreco
                        mercado={mercado}
                        produto={produto}
                        aoLancar={() => setVersao(versao + 1)}
                    />
                    <Comparativo
                        produtoId={produto.id}
                        mercadoId={mercado.id}
                        cidade={mercado.cidade}
                        versao={versao}
                    />
                    <GraficoEvolucao produtoId={produto.id} mercadoId={mercado.id} versao={versao} />
                    /
                    <Historico produtoId={produto.id} mercadoId={mercado.id} versao={versao} />
                </section>
            )}
        </main>
    )};