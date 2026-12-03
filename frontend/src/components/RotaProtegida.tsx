import type { ReactNode } from 'react';
import { Navigate } from 'react-router';
import { lerToken } from '../services/api';
type Props = {
    children: ReactNode;
};
// "Segurança" do frontend: sem token, manda para o login
export function RotaProtegida({ children }: Props) {
    if (!lerToken()) {
        return <Navigate to="/login" replace />;
    }
    return children;
}