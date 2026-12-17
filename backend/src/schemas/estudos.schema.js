const { z } = require('zod');

// Regras de validação da Instituição
const instituicaoSchema = z.object({
    nome: z.string({ error: "O nome da instituição é obrigatório e deve ser um texto" })
        .trim()
        .min(2, "O nome da instituição deve ter pelo menos 2 caracteres")
        .max(100, "O nome da instituição deve ter no máximo 100 caracteres"),
    tipo: z.enum(['FACULDADE', 'CURSO', 'AUTODIDATA'], {
        error: "O tipo deve ser FACULDADE, CURSO ou AUTODIDATA"
    })
});

// Regras de validação da Matéria
const materiaSchema = z.object({
    nome: z.string({ error: "O nome da matéria é obrigatório e deve ser um texto" })
        .trim()
        .min(2, "O nome da matéria deve ter pelo menos 2 caracteres")
        .max(100, "O nome da matéria deve ter no máximo 100 caracteres"),
    professor: z.string({ error: "O professor deve ser um texto" })
        .trim()
        .max(100, "O nome do professor deve ter no máximo 100 caracteres")
        .optional(),
    instituicaoId: z.number({ error: "O ID da instituição é obrigatório e deve ser um número" })
        .int("O ID da instituição deve ser um número inteiro")
        .positive("Informe um ID de instituição válido")
});

// Regras de validação da Tarefa
const tarefaSchema = z.object({
    titulo: z.string({ error: "O título da tarefa é obrigatório e deve ser um texto" })
        .trim()
        .min(3, "O título da tarefa deve ter pelo menos 3 caracteres")
        .max(150, "O título da tarefa deve ter no máximo 150 caracteres"),
    descricao: z.string({ error: "A descrição deve ser um texto" })
        .trim()
        .max(2000, "A descrição deve ter no máximo 2000 caracteres")
        .optional(),
    tipo: z.enum(['ATIVIDADE', 'PROVA', 'ESTUDO'], {
        error: "O tipo deve ser ATIVIDADE, PROVA ou ESTUDO"
    }).optional(),
    prioridade: z.enum(['BAIXA', 'MEDIA', 'ALTA'], {
        error: "A prioridade deve ser BAIXA, MEDIA ou ALTA"
    }).optional(),
    status: z.enum(['PENDENTE', 'EM_ANDAMENTO', 'CONCLUIDA'], {
        error: "O status deve ser PENDENTE, EM_ANDAMENTO ou CONCLUIDA"
    }).optional(),
    dataEntrega: z.coerce.date({ error: "A data de entrega é inválida. Use o formato AAAA-MM-DD" })
        .nullable()
        .optional(),
    materiaId: z.number({ error: "O ID da matéria é obrigatório e deve ser um número" })
        .int("O ID da matéria deve ser um número inteiro")
        .positive("Informe um ID de matéria válido")
});

// Para o PATCH: todos os campos viram opcionais
const tarefaAtualizacaoParcialSchema = tarefaSchema.partial();

module.exports = { instituicaoSchema, materiaSchema, tarefaSchema, tarefaAtualizacaoParcialSchema };