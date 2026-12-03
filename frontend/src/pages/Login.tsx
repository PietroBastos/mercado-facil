import { useState, type SubmitEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { CampoTexto } from '../components/CampoTexto';
import { StatusServidor } from '../components/StatusServidor';
import { lerToken } from '../services/api';
import { entrar } from '../services/auth';
export function Login() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [erro, setErro] = useState('');
    const [enviando, setEnviando] = useState(false);
    // Quem já está logado não precisa ver o login
    if (lerToken()) {
        return <Navigate to="/" replace />;
    }
    async function aoEnviar(evento: SubmitEvent<HTMLFormElement>) {
        evento.preventDefault(); // impede a página de recarregar
        setErro('');
        setEnviando(true);
        try {
            await entrar(email.trim(), senha);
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
                <h1>🛒 Mercado Fácil</h1>
                <p className="suave">Compare preços e economize nas compras.</p>
                <form className="formulario" onSubmit={aoEnviar}>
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
                        autoComplete="current-password"
                    />
                    {erro && <p className="erro" role="alert">{erro}</p>}
                    <button type="submit" disabled={enviando}>
                        {enviando ? 'Entrando...' : 'Entrar'}
                    </button>
                </form>
                <p>
                    Ainda não tem conta? <Link to="/cadastro">Cadastre-se</Link>
                </p>
                <StatusServidor />
            </div>
        </main>
    );
}