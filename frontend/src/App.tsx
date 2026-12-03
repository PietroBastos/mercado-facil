import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { RotaProtegida } from './components/RotaProtegida';
import { Cadastro } from './pages/Cadastro';
import { Login } from './pages/Login';
import { Principal } from './pages/Principal';
export default function App() {
return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />
        {/* Página principal: só entra quem tem token */}
        <Route
          path="/"
          element={
            <RotaProtegida>
              <Principal />
            </RotaProtegida>
          }
        />
        {/* Qualquer outro endereço volta para o início */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}