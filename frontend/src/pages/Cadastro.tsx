import { useState, type SubmitEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { CampoTexto } from '../components/CampoTexto';
import { lerToken } from '../services/api';
import { cadastrar } from '../services/auth';
export function Cadastro() {
    const navigate = useNavigate();
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [confirmacao, setConfirmacao] = useState('');
    const [erro, setErro] = useState('');
    const [enviando, setEnviando] = useState(false);
    if (lerToken()) {
        return <Navigate to="/" replace />;
    }

    async function aoEnviar(evento: SubmitEvent<HTMLFormElement>) {
        evento.preventDefault();
        // Esta regra só o frontend confere: o backend nem recebe a confirmação
        if (senha !== confirmacao) {
            setErro('As senhas não são iguais.');
            return;
        } setErro('');
        setEnviando(true);
        try {
            await cadastrar(nome.trim(), email.trim(), senha);
            navigate('/');
        } catch (e) {
            setErro((e as Error).message);
        } finally {
            setEnviando(false);
        }
    }

    return (
        <main className="pagina-central">
            <div className="cartao">
                <h1>Criar conta</h1>
                <p className="suave">Leva menos de um minuto.</p>
                <form className="formulario" onSubmit={aoEnviar}>
                    <CampoTexto
                        rotulo="Nome"
                        valor={nome}
                        aoMudar={setNome}
                        minimo={2}
                        autoComplete="name"
                    />
                    <CampoTexto
                        rotulo="E-mail"
                        tipo="email"
                        valor={email}
                        aoMudar={setEmail}
                        autoComplete="email"
                    />
                    <CampoTexto

                        rotulo="Senha"
                        tipo="password"
                        valor={senha}
                        aoMudar={setSenha}
                        minimo={6}
                        dica="Pelo menos 6 caracteres."
                        autoComplete="new-password"
                    />
                    <CampoTexto
                        rotulo="Confirme a senha"
                        tipo="password"
                        valor={confirmacao}
                        aoMudar={setConfirmacao}
                        autoComplete="new-password"
                    />
                    {erro && <p className="erro" role="alert">{erro}</p>}
                    <button type="submit" disabled={enviando}>
                        {enviando ? 'Criando conta...' : 'Criar conta'}
                    </button>
                </form>
                <p>
                    Já tem conta? <Link to="/login">Entrar</Link>
                </p>
            </div>
        </main>
    );
}