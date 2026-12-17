// Recebe um schema do Zod e valida o corpo (req.body) da requisição
const validarDados = (schema) => (req, res, next) => {
    const resultado = schema.safeParse(req.body);

    if (!resultado.success) {
        const errosAmigaveis = resultado.error.issues.map((erro) => ({
            campo: erro.path[0],
            mensagem: erro.message,
        }));
        return res.status(400).json({
            sucesso: false,
            erro: "Falha na validação dos dados",
            codigo: "DADOS_INVALIDOS",
            detalhes: errosAmigaveis
        });
    }

    // Guarda os dados já validados (e convertidos) de volta no req.body
    req.body = resultado.data;
    next();
};

module.exports = validarDados;