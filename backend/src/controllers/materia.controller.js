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
        erro: 'Matéria não encontrada.',
        codigo: 'NAO_ENCONTRADO',
    });

// Resposta padrão quando o instituicaoId enviado não existe no banco
const instituicaoInexistente = (res) =>
    res.status(400).json({
        sucesso: false,
        erro: 'A instituição informada não existe.',
        codigo: 'INSTITUICAO_INEXISTENTE',
    });

// ================== HANDLERS DE MATÉRIAS ==================

// Listar matérias com a instituição de cada uma
// Filtro opcional: GET /materias?instituicaoId=1
const listarMaterias = async (req, res, next) => {
    try {
        const filtro = {};

        // Se veio o filtro na URL, verifica se é um ID válido
        if (req.query.instituicaoId !== undefined) {
            const instituicaoId = Number(req.query.instituicaoId);
            if (!Number.isInteger(instituicaoId) || instituicaoId <= 0) {
                return idInvalido(res);
            }
            filtro.instituicaoId = instituicaoId;
        }

        const materias = await prisma.materia.findMany({
            where: filtro,
            include: { instituicao: true },
            orderBy: { nome: 'asc' }
        });
        res.status(200).json(materias);
    } catch (erro) {
        next(erro);
    }
};

// Buscar matéria por ID, com a instituição e as tarefas dela
const buscarMateriaPorId = async (req, res, next) => {
    try {
        // Recebendo e verificando ID
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return idInvalido(res);
        }

        // Verificando se existe registro e buscando
        const materia = await prisma.materia.findUnique({
            where: { id },
            include: { instituicao: true, tarefas: true }
        });
        if (!materia) {
            return naoEncontrado(res);
        }

        res.status(200).json(materia);
    } catch (erro) {
        next(erro);
    }
};

// Criar matéria
const criarMateria = async (req, res, next) => {
    try {
        const novaMateria = await prisma.materia.create({
            data: req.body,
            include: { instituicao: true }
        });
        res.status(201).json(novaMateria);
    } catch (erro) {
        // P2003 = o instituicaoId enviado não existe
        if (erro.code === 'P2003') {
            return instituicaoInexistente(res);
        }
        next(erro);
    }
};

// Atualizar matéria
const atualizarMateria = async (req, res, next) => {
    try {
        // Recebendo e verificando ID
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return idInvalido(res);
        }

        // Verificando se existe registro
        const existente = await prisma.materia.findUnique({
            where: { id }
        });
        if (!existente) {
            return naoEncontrado(res);
        }

        // Atualizando registro
        const materiaAtualizada = await prisma.materia.update({
            where: { id },
            data: req.body,
            include: { instituicao: true }
        });

        res.status(200).json(materiaAtualizada);
    } catch (erro) {
        if (erro.code === 'P2003') {
            return instituicaoInexistente(res);
        }
        next(erro);
    }
};

// Deletar matéria
const deletarMateria = async (req, res, next) => {
    try {
        // Recebendo e verificando ID
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return idInvalido(res);
        }

        // Verificando se existe registro
        const existente = await prisma.materia.findUnique({
            where: { id }
        });
        if (!existente) {
            return naoEncontrado(res);
        }

        // Deletando matéria
        await prisma.materia.delete({
            where: { id }
        });

        res.status(200).json({ mensagem: "Matéria removida com sucesso" });
    } catch (erro) {
        next(erro);
    }
};

// Exportação
module.exports = { listarMaterias, buscarMateriaPorId, criarMateria, atualizarMateria, deletarMateria };