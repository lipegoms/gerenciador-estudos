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
        erro: 'Instituição não encontrada.',
        codigo: 'NAO_ENCONTRADO',
    });

// ================== HANDLERS DE INSTITUIÇÕES ==================

// Listar instituições com suas matérias e as tarefas de cada matéria
const listarInstituicoes = async (req, res, next) => {
    try {
        const instituicoes = await prisma.instituicao.findMany({
            include: { materias: { include: { tarefas: true } } },
            orderBy: { nome: 'asc' }
        });
        res.status(200).json(instituicoes);
    } catch (erro) {
        next(erro);
    }
};

// Buscar instituição por ID
const buscarInstituicaoPorId = async (req, res, next) => {
    try {
        // Recebendo e verificando ID
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return idInvalido(res);
        }

        // Verificando se existe registro e buscando
        const instituicao = await prisma.instituicao.findUnique({
            where: { id },
            include: { materias: { include: { tarefas: true } } }
        });
        if (!instituicao) {
            return naoEncontrado(res);
        }

        res.status(200).json(instituicao);
    } catch (erro) {
        next(erro);
    }
};

// Criar instituição
const criarInstituicao = async (req, res, next) => {
    try {
        const novaInstituicao = await prisma.instituicao.create({ data: req.body });
        res.status(201).json(novaInstituicao);
    } catch (erro) {
        next(erro);
    }
};

// Atualizar instituição
const atualizarInstituicao = async (req, res, next) => {
    try {
        // Recebendo e verificando ID
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return idInvalido(res);
        }

        // Verificando se existe registro
        const existente = await prisma.instituicao.findUnique({
            where: { id }
        });
        if (!existente) {
            return naoEncontrado(res);
        }

        // Atualizando registro
        const instituicaoAtualizada = await prisma.instituicao.update({
            where: { id },
            data: req.body
        });

        res.status(200).json(instituicaoAtualizada);
    } catch (erro) {
        next(erro);
    }
};

// Deletar instituição (as matérias e tarefas dela também são apagadas)
const deletarInstituicao = async (req, res, next) => {
    try {
        // Recebendo e verificando ID
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return idInvalido(res);
        }

        // Verificando se existe registro
        const existente = await prisma.instituicao.findUnique({
            where: { id }
        });
        if (!existente) {
            return naoEncontrado(res);
        }

        // Deletando instituição
        await prisma.instituicao.delete({
            where: { id }
        });

        res.status(200).json({ mensagem: "Instituição removida com sucesso" });
    } catch (erro) {
        next(erro);
    }
};

// Exportação
module.exports = { listarInstituicoes, buscarInstituicaoPorId, criarInstituicao, atualizarInstituicao, deletarInstituicao };