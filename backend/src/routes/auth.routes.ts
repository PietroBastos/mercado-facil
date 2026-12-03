import { Router } from 'express';
import { supabase, criarClienteLogin } from '../config/supabase';
import { verificarToken } from '../middlewares/autenticacao';

const router = Router();
const EMAIL_VALIDO =/^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/cadastro', async (req, res)=> {
    const nome = String(req.body?.nome ?? '').trim();
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const senha = String(req.body?.senha ?? '');

    if (nome.length < 2) {
        res.status(400).json({erro:'Informe seu nome'});
        return;
    }

    if (!EMAIL_VALIDO.test(email)) {
        res.status(400).json({erro:'E-mail inválido.'});
        return;
    }

    if (senha.length < 6) {
        res.status(400).json({erro:'A senha deve ter pelo menos 6 caracteres'});
        return;
    }

    const { data, error } = await supabase.auth.admin.createUser({
        email,
        password: senha,
        email_confirm: true,
        user_metadata: {nome},
    });

    if (error) {
        if (error.code === 'email_exists') {
            res.status(409).json({ erro: 'Este e-mail já está cadastrado.'});
            return;
        }
        res.status(400).json({ erro: error.message});
        return;
    }
    res.status(201).json({
        mensagem:'Cadastro realizado com sucesso!',
        usuario: { id: data.user.id, nome, email},
    });
});

router.post('/login', async (req, res)=> {
    const email = String(req.body?.email ?? '').trim ().toLowerCase();
    const senha = String(req.body?.senha ?? '');

    if (!email || !senha) {
        res.status(400).json({ erro: 'Informe e-mail e senha.'});
        return;
    }

    const clienteLogin = criarClienteLogin ();
    const { data, error} = await clienteLogin.auth.signInWithPassword({
        email,
        password: senha, 
    });

    if (error || !data.session){
        res.status(401).json({ erro: 'E-mail ou senha incorretos'});
        return;
    }

    const { data: perfil} = await supabase
     .from('usuarios')
     .select('nome')
     .eq('id', data.user.id)
     .single ();

   
     res.json ({
        token: data.session.access_token,
        expira_em: data.session.expires_at,
        usuario: {
            id: data.user.id,
            email: data.user.email,
            nome: perfil?.nome ?? 'Sem nome',
         },
    });
 });

router.get('/eu',verificarToken, async (req, res)=>{ 
     const { data: perfil, error } = await supabase
     .from('usuarios')
     .select('id, nome')
     .eq('iq', req.usuario!.id)
     .single ()
    if (error) {
        res.status (404).json({ erro: 'Perfil não encontrado.'});
        return;
    }
    res.json({ ...perfil, email: req.usuario! .email });

});

export default router;




