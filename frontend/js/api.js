// Endereço da API (back-end)
const API_URL = "http://localhost:3000";

// ================== REQUISIÇÃO GENÉRICA ==================

// Faz a requisição, converte a resposta em JSON e trata os erros
async function requisicao(caminho, opcoes) {
    let resposta;

    try {
        resposta = await fetch(`${API_URL}${caminho}`, opcoes);
    } catch (erro) {
        // O fetch só falha aqui quando não consegue falar com o servidor
        throw new Error("Não foi possível conectar à API. Verifique se o servidor está rodando (npm run dev).");
    }

    const dados = await resposta.json();

    if (!resposta.ok) {
        // A API envia a mensagem de erro no campo "erro"
        let mensagem = dados.erro || "Erro ao comunicar com a API.";

        // Nos erros de validação, a API também envia a lista "detalhes" com a mensagem de cada campo
        if (dados.detalhes) {
            const mensagens = [];
            for (const detalhe of dados.detalhes) {
                mensagens.push(detalhe.mensagem);
            }
            mensagem = mensagens.join(". ");
        }

        throw new Error(mensagem);
    }

    return dados;
}

// Monta as opções do fetch para enviar dados em JSON (usado no POST, PUT e PATCH)
function opcoesJson(metodo, dados) {
    return {
        method: metodo,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados)
    };
}

// ================== INSTITUIÇÕES ==================

// Lista as instituições com suas matérias e as tarefas de cada matéria
async function listarInstituicoes() {
    return await requisicao("/instituicoes");
}

// Cadastra uma instituição
async function criarInstituicao(dados) {
    return await requisicao("/instituicoes", opcoesJson("POST", dados));
}

// Atualiza uma instituição
async function atualizarInstituicao(id, dados) {
    return await requisicao(`/instituicoes/${id}`, opcoesJson("PUT", dados));
}

// Exclui uma instituição (as matérias e tarefas dela também são apagadas)
async function excluirInstituicao(id) {
    return await requisicao(`/instituicoes/${id}`, { method: "DELETE" });
}

// ================== MATÉRIAS ==================

// Lista as matérias com a instituição de cada uma
async function listarMaterias() {
    return await requisicao("/materias");
}

// Cadastra uma matéria
async function criarMateria(dados) {
    return await requisicao("/materias", opcoesJson("POST", dados));
}

// Atualiza uma matéria
async function atualizarMateria(id, dados) {
    return await requisicao(`/materias/${id}`, opcoesJson("PUT", dados));
}

// Exclui uma matéria (as tarefas dela também são apagadas)
async function excluirMateria(id) {
    return await requisicao(`/materias/${id}`, { method: "DELETE" });
}

// ================== TAREFAS ==================

// Lista as tarefas com a matéria e a instituição de cada uma
async function listarTarefas() {
    return await requisicao("/tarefas");
}

// Cadastra uma tarefa
async function criarTarefa(dados) {
    return await requisicao("/tarefas", opcoesJson("POST", dados));
}

// Atualiza todos os campos de uma tarefa
async function atualizarTarefa(id, dados) {
    return await requisicao(`/tarefas/${id}`, opcoesJson("PUT", dados));
}

// Atualiza só alguns campos de uma tarefa (ex.: { status: "CONCLUIDA" })
async function atualizarParcialTarefa(id, dados) {
    return await requisicao(`/tarefas/${id}`, opcoesJson("PATCH", dados));
}

// Exclui uma tarefa
async function excluirTarefa(id) {
    return await requisicao(`/tarefas/${id}`, { method: "DELETE" });
}