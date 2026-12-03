import { Request, Response, NextFunction } from "express";
import { supabase } from '../config/supabase';


export async function verificarToken(req:Request, res:Response, next:NextFunction){
  const cabecalho = req.headers.authorization;

    if (!cabecalho || !cabecalho.startsWith('Bearer ')) {
      res.status(401).json({erro:'Faça login para continuar.'});
      return;
    }

    const token = cabecalho.slice(7);

    const { data, error} = await supabase.auth.getUser(token);

    if (error || !data.user) {
        res.status(401).json({erro: 'Sessão inválida ou expirada. Faça login novamente.'});
        return;
    }
    req.usuario = {id: data.user.id, email: data.user.email??''};
    next();

}
