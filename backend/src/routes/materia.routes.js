// Importações
const express = require('express');
const router = express.Router();
const validar = require('../middlewares/validar');

const { materiaSchema } = require('../schemas/estudos.schema');
const { listarMaterias, buscarMateriaPorId, criarMateria, atualizarMateria, deletarMateria } = require('../controllers/materia.controller');

// ==================== ROTAS ====================

router.get('/', listarMaterias);
router.get('/:id', buscarMateriaPorId);
router.post('/', validar(materiaSchema), criarMateria);
router.put('/:id', validar(materiaSchema), atualizarMateria);
router.delete('/:id', deletarMateria);

// Exportação
module.exports = router;