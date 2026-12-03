import { Router } from 'express';
import { supabase } from '../config/supabase';
import { verificarToken } from '../middlewares/autenticacao';
import { limparBusca, lerId, lerPreco, lerData, hoje } from '../utils/validacao';
const router = Router();
// Formato de cada linha que o banco devolve quando
// pedimos o preço junto com o mercado dele
type PrecoComMercado = {
    id: number;
    preco: number;
    data_registro: string;
    mercado_id: number;
    mercados: { nome: string; cidade: string };
};
// Todas as rotas de preços exigem login
router.use(verificarToken);

// =========================================
// POST /api/precos
// Registra o preço de um produto em um mercado
// =========================================
router.post('/', async (req, res) => {
    const produtoId = lerId(req.body?.produto_id);
    const mercadoId = lerId(req.body?.mercado_id);
    const preco = lerPreco(req.body?.preco);
    // A data é opcional: se não vier, usa a data de hoje
    const dataInformada = req.body?.data_registro;
    const data = dataInformada ? lerData(dataInformada) : hoje();
    // Validações
    if (!produtoId || !mercadoId) {
        res.status(400).json({ erro: 'Escolha o produto e o mercado.' });
        return;
    }
    if (preco === null) {
        res.status(400).json({ erro: 'Informe um preço válido, maior que zero.' });
        return;
    }
    if (!data) {
        res.status(400).json({ erro: 'Data inválida. Use o formato AAAA-MM-DD.' });
        return;
    }
    if (data > hoje()) {
        res.status(400).json({ erro: 'A data não pode ser no futuro.' });
        return;
    }
    const { data: registro, error } = await supabase
        .from('precos')
        .insert({
            produto_id: produtoId,
            mercado_id: mercadoId,
            preco,
            data_registro: data,
            usuario_id: req.usuario!.id,
        })
        .select('id, produto_id, mercado_id, preco, data_registro')
        .single();
    if (error) {
        // 23503 = o produto ou o mercado não existe no banco
        if (error.code === '23503') {
            res.status(404).json({ erro: 'Produto ou mercado não encontrado.' });
            return;
        }
        res.status(500).json({ erro: error.message });
        return;
    }
    res.status(201).json(registro);
});

// =========================================
// GET /api/precos/historico?produto_id=1&mercado_id=2
// Lista os preços de um produto, do mais antigo ao mais novo
// =========================================
router.get ('/historico', async (req, res) => {
    const produtoId = lerId(req.query.produto_id);
    if (!produtoId) {
        res.status(400).json({ erro: 'Informe o produto_id.' });
        return;
    }
    let consulta = supabase
        .from('precos')
        .select('id, preco, data_registro, mercado_id, mercados(nome, cidade)')
        .eq('produto_id', produtoId);
    // Filtro opcional: só um mercado
    if (req.query.mercado_id !== undefined) {
        const mercadoId = lerId(req.query.mercado_id);
        if (!mercadoId) {
            res.status(400).json({ erro: 'mercado_id inválido.' });
            return;
        }
        consulta = consulta.eq('mercado_id', mercadoId);
    }
    const { data, error } = await consulta
        .order('data_registro', { ascending: true })
        .order('id', { ascending: true })
        .limit(500)
        .overrideTypes<PrecoComMercado[], { merge: false }>();
    if (error) {
        res.status(500).json({ erro: error.message });
        return;
    }
    // "Achata" o resultado: tira o mercado de dentro do objeto aninhado
    const historico = data.map((linha) => ({
        id: linha.id,
        data: linha.data_registro,
        preco: Number(linha.preco),
        mercado_id: linha.mercado_id,
        mercado: linha.mercados.nome,
        cidade: linha.mercados.cidade,
    }));
    res.json(historico)
    });

// =========================================
// GET /api/precos/comparativo?produto_id=1&cidade=ubá
// Último preço de cada mercado, do mais barato ao mais caro
// =========================================
type LinhaComparativo = {
    mercado_id: number;
    mercado: string;
    cidade: string;
    preco_atual: number;
    data_atual: string;
    preco_anterior: number | null;
    variacao_percentual: number | null;
};
router.get ('/comparativo', async (req, res) => {
    const produtoId = lerId(req.query.produto_id);
    const cidade = limparBusca(req.query.cidade);
    if (!produtoId) {
        res.status(400).json({ erro: 'Informe o produto_id.' });
        return;
    }
    // !inner: só traz preços de mercados que passam no filtro de cidade
    let consulta = supabase
        .from('precos')
        .select('id, preco, data_registro, mercado_id, mercados!inner(nome, cidade)')
        .eq('produto_id', produtoId);
    if (cidade) {
        consulta = consulta.ilike('mercados.cidade', `%${cidade}%`);
    }
    // Do mais NOVO para o mais antigo
    const { data, error } = await consulta
        .order('data_registro', { ascending: false })
        .order('id', { ascending: false })
        .limit(1000)
        .overrideTypes<PrecoComMercado[], { merge: false }>();
    if (error) {
        res.status(500).json({ erro: error.message });
        return;
    }

    // Separa por mercado: o 1o preço que aparece é o atual,
    // o 2o é o anterior
    const porMercado = new Map<number, LinhaComparativo>();
    for (const linha of data) {
        const preco = Number(linha.preco);
        const jaVisto = porMercado.get(linha.mercado_id);
        if (!jaVisto) {
            porMercado.set(linha.mercado_id, {
                mercado_id: linha.mercado_id,
                mercado: linha.mercados.nome,
                cidade: linha.mercados.cidade,
                preco_atual: preco,
                data_atual: linha.data_registro,
                preco_anterior: null,
                variacao_percentual: null,
            });
        } else if (jaVisto.preco_anterior === null) {
            jaVisto.preco_anterior = preco;
            const variacao = ((jaVisto.preco_atual - preco) / preco) * 100;
            jaVisto.variacao_percentual = Math.round(variacao * 10) / 10;
        }
    }
    // Ordena do mais barato para o mais caro
    const mercados = [...porMercado.values()].sort(
        (a, b) => a.preco_atual - b.preco_atual
    );
    if (mercados.length === 0) {
        res.json({ produto_id: produtoId, total_mercados: 0, mercados: [] });
        return;
    }
    const maisBarato = mercados[0];
    const maisCaro = mercados[mercados.length - 1];
    res.json({
        produto_id: produtoId,
        total_mercados: mercados.length,
        mais_barato: maisBarato.mercado,
        mais_caro: maisCaro.mercado,
        economia: Math.round((maisCaro.preco_atual - maisBarato.preco_atual) * 100) / 100,
        mercados,
    });


});
export default router;