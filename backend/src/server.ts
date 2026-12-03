import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes';
import mercadosRoutes from './routes/mercados.routes';
import produtosRoutes from './routes/produtos.routes';
import precosRoutes from './routes/precos.routes';

const app = express();
const PORTA = Number(process.env.PORT) || 3001;

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173'}));
app.use(express.json());

app.get('/api/saude', (req,res)=> {
    res.json({ status: 'ok', mensagem: 'Servidor do Mercado fácil funcionando!'});
});


app.use('/api/auth', authRoutes);
app.use('/api/mercados', mercadosRoutes);
app.use('/api/produtos', produtosRoutes);
app.use('/api/precos', precosRoutes);


app.listen(PORTA, () => {
    console.log(`Servidor rodando em http://localhost:${PORTA}`);
})


