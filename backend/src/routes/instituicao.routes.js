// Importações
const express = require('express');
const router = express.Router();
const validar = require('../middlewares/validar');

const { instituicaoSchema } = require('../schemas/estudos.schema');
const { listarInstituicoes, buscarInstituicaoPorId, criarInstituicao, atualizarInstituicao, deletarInstituicao } = require('../controllers/instituicao.controller');

// ==================== ROTAS ====================

router.get('/', listarInstituicoes);
router.get('/:id', buscarInstituicaoPorId);
router.post('/', validar(instituicaoSchema), criarInstituicao);
router.put('/:id', validar(instituicaoSchema), atualizarInstituicao);
router.delete('/:id', deletarInstituicao);

// Exportação
module.exports = router;