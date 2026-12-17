// Importação
const prisma = require('../config/prisma');

// ================== FUNÇÕES ==================

// Resposta padrão para ID inválido na URL
const idInvalido = (res) =>
    res.status(400).json({
        sucesso: false,
        erro: 'O ID informado na URL deve ser um número inteiro positivo.',
        codigo: 'ID_INVALIDO',
    });

// Resposta padrão para registro inexistente
const naoEncontrado = (res) =>
    res.status(404).json({
        sucesso: false,
        erro: 'Tarefa não encontrada.',
        codigo: 'NAO_ENCONTRADO',
    });

// Resposta padrão quando o materiaId enviado não existe no banco
const materiaInexistente = (res) =>
    res.status(400).json({
        sucesso: false,
        erro: 'A matéria informada não existe.',
        codigo: 'MATERIA_INEXISTENTE',
    });

// Dados que acompanham cada tarefa: a matéria e, dentro dela, a instituição
const incluirMateriaEInstituicao = { materia: { include: { instituicao: true } } };

// ================== HANDLERS DE TAREFAS ==================

// Listar tarefas com a matéria e a instituição de cada uma
const listarTarefas = async (req, res, next) => {
    try {
        const tarefas = await prisma.tarefa.findMany({
            include: incluirMateriaEInstituicao,
            orderBy: { id: 'asc' }
        });
        res.status(200).json(tarefas);
    } catch (erro) {
        next(erro);
    }
};

// Buscar tarefa por ID
const buscarTarefaPorId = async (req, res, next) => {
    try {
        // Recebendo e verificando ID
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return idInvalido(res);
        }

        // Verificando se existe registro e buscando
        const tarefa = await prisma.tarefa.findUnique({
            where: { id },
            include: incluirMateriaEInstituicao
        });
        if (!tarefa) {
            return naoEncontrado(res);
        }

        res.status(200).json(tarefa);
    } catch (erro) {
        next(erro);
    }
};

// Criar tarefa
const criarTarefa = async (req, res, next) => {
    try {
        const novaTarefa = await prisma.tarefa.create({
            data: req.body,
            include: incluirMateriaEInstituicao
        });
        res.status(201).json(novaTarefa);
    } catch (erro) {
        // P2003 = o materiaId enviado não existe
        if (erro.code === 'P2003') {
            return materiaInexistente(res);
        }
        next(erro);
    }
};

// Atualizar tarefa
const atualizarTarefa = async (req, res, next) => {
    try {
        // Recebendo e verificando ID
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return idInvalido(res);
        }

        // Verificando se existe registro
        const existente = await prisma.tarefa.findUnique({
            where: { id }
        });
        if (!existente) {
            return naoEncontrado(res);
        }

        // Atualizando registro (só os campos que vieram no req.body)
        const tarefaAtualizada = await prisma.tarefa.update({
            where: { id },
            data: req.body,
            include: incluirMateriaEInstituicao
        });

        res.status(200).json(tarefaAtualizada);
    } catch (erro) {
        if (erro.code === 'P2003') {
            return materiaInexistente(res);
        }
        next(erro);
    }
};

// Deletar tarefa
const deletarTarefa = async (req, res, next) => {
    try {
        // Recebendo e verificando ID
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return idInvalido(res);
        }

        // Verificando se existe registro
        const existente = await prisma.tarefa.findUnique({
            where: { id }
        });
        if (!existente) {
            return naoEncontrado(res);
        }

        // Deletando tarefa
        await prisma.tarefa.delete({
            where: { id }
        });

        res.status(200).json({ mensagem: "Tarefa removida com sucesso" });
    } catch (erro) {
        next(erro);
    }
};

// Exportação
module.exports = { listarTarefas, buscarTarefaPorId, criarTarefa, atualizarTarefa, deletarTarefa };