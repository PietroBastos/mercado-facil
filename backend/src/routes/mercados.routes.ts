import { Router } from 'express';
import { supabase } from '../config/supabase';
import { verificarToken } from '../middlewares/autenticacao';
import { limparTexto, limparBusca, lerId } from '../utils/validacao';
const router = Router();
// Todas as rotas deste arquivo exigem login
router.use(verificarToken);

// =========================================
// GET /api/mercados?busca=central&cidade=ubá
// Lista os mercados (com filtros opcionais)
// =========================================
router.get('/', async (req, res) => {
    const busca = limparBusca(req.query.busca);
    const cidade = limparBusca(req.query.cidade);
    // 1. Começa a montar a consulta
    let consulta = supabase
        .from('mercados')
        .select('id, nome, endereco, cidade');
    // 2. Acrescenta os filtros, só se foram informados
    if (busca) {
        consulta = consulta.ilike('nome', `%${busca}%`);
    }
    if (cidade) {
        consulta = consulta.ilike('cidade', `%${cidade}%`);
    }
    // 3. Ordena, limita e executa
    const { data, error } = await consulta.order('nome').limit(50);
    if (error) {
        res.status(500).json({ erro: error.message });
        return;
    }
    res.json(data);
});

// =========================================
// GET /api/mercados/:id
// Mostra um mercado específico
// =========================================
router.get('/:id', async (req, res) => {
    const id = lerId(req.params.id);
    if (!id) {
        res.status(400).json({ erro: 'Id inválido.' });
        return;
    }
    const { data, error } = await supabase
        .from('mercados')
        .select('id, nome, endereco, cidade, criado_em')
        .eq('id', id)
        .maybeSingle();
    if (error) {
        res.status(500).json({ erro: error.message });
        return;
    }
    if (!data) {
        res.status(404).json({ erro: 'Mercado não encontrado.' });
        return;
    }
    res.json(data);
});


// =========================================
// POST /api/mercados
// Cadastra um novo mercado
// =========================================
router.post('/', async (req, res) => {
    const nome = limparTexto(req.body?.nome);
    const endereco = limparTexto(req.body?.endereco);
    const cidade = limparTexto(req.body?.cidade);
    // Validações
    if (nome.length < 2) {
        res.status(400).json({ erro: 'Informe o nome do mercado.' });
        return;
    }
    if (cidade.length < 2) {
        res.status(400).json({ erro: 'Informe a cidade do mercado.' });
        return;
    }
    const { data, error } = await supabase
        .from('mercados')
        .insert({
            nome,
            endereco: endereco || null,
            cidade,
            criado_por: req.usuario!.id,
        })
        .select('id, nome, endereco, cidade')
        .single();
    if (error) {
        // 23505 = o banco recusou porque o registro já existe
        if (error.code === '23505') {
            res.status(409).json({ erro: 'Este mercado já está cadastrado nesta cidade.' });
            return;
        }
        res.status(500).json({ erro: error.message });
        return;
    }
    res.status(201).json(data);
});
export default router;