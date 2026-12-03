import { Router } from 'express';
import { supabase } from '../config/supabase';
import { verificarToken } from '../middlewares/autenticacao';
import { limparTexto, limparBusca, lerId } from '../utils/validacao';
const router = Router();

// Unidades aceitas (as mesmas da regra do banco)
const UNIDADES = ['kg', 'g', 'L', 'ml', 'un'];

// Todas as rotas deste arquivo exigem login
router.use(verificarToken);

// =========================================
// GET /api/produtos?busca=arroz&categoria=grãos
// Procura pela descrição OU pela marca
// =========================================
router.get('/', async (req, res) => {
    const busca = limparBusca(req.query.busca);
    const categoria = limparBusca(req.query.categoria);
    let consulta = supabase
        .from('produtos')
        .select('id, descricao, marca, tamanho, unidade, categoria');
    if (busca) {
        // or(): a palavra pode estar na descrição OU na marca
        consulta = consulta.or(`descricao.ilike.%${busca}%,marca.ilike.%${busca}%`);
    }
    if (categoria) {
        consulta = consulta.ilike('categoria', `%${categoria}%`);
    }
    const { data, error } = await consulta.order('descricao').limit(50);
    if (error) {
        res.status(500).json({ erro: error.message });
        return;
    }
    res.json(data);
});

// =========================================
// GET /api/produtos/:id
// =========================================
router.get('/:id', async (req, res) => {
    const id = lerId(req.params.id);
    if (!id) {
        res.status(400).json({ erro: 'Id inválido.' });
        return;
    }
    const { data, error } = await supabase
        .from('produtos')
        .select('id, descricao, marca, tamanho, unidade, categoria, criado_em')
        .eq('id', id)
        .maybeSingle();
    if (error) {
        res.status(500).json({ erro: error.message });
        return;
    }
    if (!data) {
        res.status(404).json({ erro: 'Produto não encontrado.' });
        return;
    }
    res.json(data);
});


// =========================================
// POST /api/produtos
// Cadastra um novo produto
// =========================================
router.post('/', async (req, res) => {
    const descricao = limparTexto(req.body?.descricao);
    const marca = limparTexto(req.body?.marca);
    const categoria = limparTexto(req.body?.categoria);
    // Aceita "1,5" e "1.5"
    const tamanho = Number(String(req.body?.tamanho ?? '').replace(',', '.'));
    // Aceita "l" ou "L", "KG" ou "kg"...
    const unidadeDigitada = limparTexto(req.body?.unidade).toLowerCase();
    const unidade = UNIDADES.find((u) => u.toLowerCase() === unidadeDigitada);
    // Validações
    if (descricao.length < 2) {
        res.status(400).json({ erro: 'Informe a descrição do produto.' });
        return;
    }
    if (marca.length < 1) {
        res.status(400).json({ erro: 'Informe a marca do produto.' });
        return;
    }
    if (!Number.isFinite(tamanho) || tamanho <= 0) {
        res.status(400).json({ erro: 'O tamanho deve ser um número maior que zero.' });
        return;
    }
    if (!unidade) {
        res.status(400).json({ erro: 'Unidade inválida. Use: kg, g, L, ml ou un.' });
        return;
    }
    const { data, error } = await supabase
        .from('produtos')
        .insert({
            descricao,
            marca,
            tamanho,
            unidade,
            categoria: categoria || null,
            criado_por: req.usuario!.id,
        })
        .select('id, descricao, marca, tamanho, unidade, categoria')
        .single();
    if (error) {
        if (error.code === '23505') {
            res.status(409).json({ erro: 'Este produto já está cadastrado.' });
            return;
        }
        res.status(500).json({ erro: error.message });
        return;
    }
    res.status(201).json(data);
});
export default router;