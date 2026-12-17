// Importações
const express = require('express');
const router = express.Router();
const validar = require('../middlewares/validar');

const { tarefaSchema, tarefaAtualizacaoParcialSchema } = require('../schemas/estudos.schema');
const { listarTarefas, buscarTarefaPorId, criarTarefa, atualizarTarefa, deletarTarefa } = require('../controllers/tarefa.controller');

// ==================== ROTAS ====================

router.get('/', listarTarefas);
router.get('/:id', buscarTarefaPorId);
router.post('/', validar(tarefaSchema), criarTarefa);
router.put('/:id', validar(tarefaSchema), atualizarTarefa);
router.patch('/:id', validar(tarefaAtualizacaoParcialSchema), atualizarTarefa);
router.delete('/:id', deletarTarefa);

// Exportação
module.exports = router;