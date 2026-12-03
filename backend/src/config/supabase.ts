import { createClient } from "@supabase/supabase-js";
import { error } from "node:console";

//lê uma variável do .env e avisa se estiver faltando

function lerVariavel(nome:string):string {
    const valor = process.env[nome];
    if (!valor) {
        throw new Error(`Falta ${nome} no arquivo .env`);
    }
    return valor;
}  

const url = lerVariavel('SUPABASE_URL');
const chaveSecreta = lerVariavel('SUPABASE_SECRET_KEY');
const chavePublica = lerVariavel('SUPABASE_PUBLISHABLE_KEY');

const opcoes ={
    auth: {
        persistSession: false,
        autoRefreshToken: false,
    }
}

//cliente principal: acesso total ao banco (backend)
export const supabase= createClient(url,chaveSecreta,opcoes);

//cliente descartável, usado apenas para fazer login
export function criarClienteLogin() {
    return createClient(url,chavePublica,opcoes);
}