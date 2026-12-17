require('dotenv').config();

const express = require('express');
const cors = require('cors');
const errorHandler = require('./middlewares/errorHandler');
const instituicaoRoutes = require('./routes/instituicao.routes');
const materiaRoutes = require('./routes/materia.routes');
const tarefaRoutes = require('./routes/tarefa.routes');

const app = express();
const PORTA = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Rota de teste (confirma que a API está no ar)
app.get('/', (req, res) => {
    res.status(200).json({ mensagem: 'API do Gerenciador de Estudos rodando!' });
});

// Conectando os grupos de rotas
app.use('/instituicoes', instituicaoRoutes);
app.use('/materias', materiaRoutes);
app.use('/tarefas', tarefaRoutes);

// Middleware de erros
app.use(errorHandler);

app.listen(PORTA, () => {
    console.log(`Servidor MVC rodando na porta ${PORTA}`);
});