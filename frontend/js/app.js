// Recebendo dados
const mensagemStatus = document.getElementById("mensagem-status");
const botoesAba = document.querySelectorAll(".aba");
const secoes = document.querySelectorAll(".secao");
const listaVisaoGeral = document.getElementById("lista-visao-geral");
const listaInstituicoes = document.getElementById("lista-instituicoes");
const listaMaterias = document.getElementById("lista-materias");
const listaTarefas = document.getElementById("lista-tarefas");

// Nomes amigáveis para os valores que vem do banco
const nomeTipoInstituicao = { FACULDADE: "Faculdade", CURSO: "Curso", AUTODIDATA: "Autodidata" };
const nomeTipoTarefa = { ATIVIDADE: "Atividade", PROVA: "Prova", ESTUDO: "Estudo" };
const nomePrioridade = { BAIXA: "Prioridade baixa", MEDIA: "Prioridade média", ALTA: "Prioridade alta" };
const nomeStatus = { PENDENTE: "Pendente", EM_ANDAMENTO: "Em andamento", CONCLUIDA: "Concluída" };

// ================== FUNÇÕES AUXILIARES ==================

// Mostra uma mensagem na tela (em vermelho quando for erro)
function mostrarStatus(texto, ehErro) {
    mensagemStatus.textContent = texto;
    if (ehErro) {
        mensagemStatus.classList.add("erro");
    } else {
        mensagemStatus.classList.remove("erro");
    }
}

// Cria um elemento HTML com classe e texto
function criarElemento(tag, classe, texto) {
    const elemento = document.createElement(tag);
    if (classe) {
        elemento.className = classe;
    }
    if (texto) {
        elemento.textContent = texto;
    }
    return elemento;
}

// Cria uma etiqueta colorida
function criarSelo(texto, valor) {
    return criarElemento("span", `selo selo-${valor.toLowerCase()}`, texto);
}

// Cria um botão pequeno de ação (Editar, Excluir, Concluir...)
// aoClicar é a função que será executada quando o botão for clicado
function criarBotaoAcao(texto, classe, aoClicar) {
    const botao = criarElemento("button", `btn-acao ${classe}`, texto);
    botao.type = "button";
    botao.addEventListener("click", aoClicar);
    return botao;
}

// Transforma "2026-12-20T00:00:00.000Z" em "20/12/2026"
function formatarData(dataIso) {
    if (!dataIso) {
        return "Sem data";
    }
    const partes = dataIso.slice(0, 10).split("-");
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

// Conta quantas tarefas de uma lista estão concluídas
function contarConcluidas(tarefas) {
    let total = 0;
    for (const tarefa of tarefas) {
        if (tarefa.status === "CONCLUIDA") {
            total++;
        }
    }
    return total;
}

// Monta o bloco de uma tarefa
// naAbaTarefas = true mostra "Matéria · Instituição" e também os botões Editar e Excluir
function criarItemTarefa(tarefa, naAbaTarefas) {
    const item = criarElemento("div", "tarefa");
    if (tarefa.status === "CONCLUIDA") {
        item.classList.add("concluida");
    }

    const topo = criarElemento("div", "tarefa-topo");
    topo.appendChild(criarElemento("strong", "tarefa-titulo", tarefa.titulo));
    topo.appendChild(criarSelo(nomeStatus[tarefa.status], tarefa.status));
    item.appendChild(topo);

    if (naAbaTarefas) {
        const origem = `${tarefa.materia.nome} · ${tarefa.materia.instituicao.nome}`;
        item.appendChild(criarElemento("p", "tarefa-origem", origem));
    }

    if (tarefa.descricao) {
        item.appendChild(criarElemento("p", "tarefa-descricao", tarefa.descricao));
    }

    const rodape = criarElemento("div", "tarefa-rodape");
    rodape.appendChild(criarSelo(nomeTipoTarefa[tarefa.tipo], tarefa.tipo));
    rodape.appendChild(criarSelo(nomePrioridade[tarefa.prioridade], tarefa.prioridade));
    rodape.appendChild(criarElemento("span", "tarefa-data", `Entrega: ${formatarData(tarefa.dataEntrega)}`));
    item.appendChild(rodape);

    // Botões de ação
    const acoes = criarElemento("div", "acoes");

    if (tarefa.status === "CONCLUIDA") {
        acoes.appendChild(criarBotaoAcao("Reabrir", "btn-reabrir", () => alterarStatusTarefa(tarefa, "PENDENTE")));
    } else {
        acoes.appendChild(criarBotaoAcao("Concluir", "btn-concluir", () => alterarStatusTarefa(tarefa, "CONCLUIDA")));
    }

    if (naAbaTarefas) {
        acoes.appendChild(criarBotaoAcao("Editar", "btn-editar", () => iniciarEdicaoTarefa(tarefa)));
        acoes.appendChild(criarBotaoAcao("Excluir", "btn-excluir", () => confirmarExclusaoTarefa(tarefa)));
    }

    item.appendChild(acoes);

    return item;
}

// ================== EXIBIÇÃO DAS LISTAS ==================

// Visão geral: cada instituição com suas matérias e as tarefas de cada matéria
function exibirVisaoGeral(instituicoes) {
    listaVisaoGeral.textContent = "";

    if (instituicoes.length === 0) {
        listaVisaoGeral.appendChild(criarElemento("p", "vazio", "Nenhuma instituição cadastrada ainda."));
        return;
    }

    for (const instituicao of instituicoes) {
        const card = criarElemento("article", "card");

        const topo = criarElemento("div", "card-topo");
        topo.appendChild(criarElemento("h3", "", instituicao.nome));
        topo.appendChild(criarSelo(nomeTipoInstituicao[instituicao.tipo], instituicao.tipo));
        card.appendChild(topo);

        if (instituicao.materias.length === 0) {
            card.appendChild(criarElemento("p", "vazio", "Nenhuma matéria cadastrada nesta instituição."));
        }

        for (const materia of instituicao.materias) {
            const bloco = criarElemento("div", "materia");

            let titulo = materia.nome;
            if (materia.professor) {
                titulo = `${materia.nome} (Prof. ${materia.professor})`;
            }
            bloco.appendChild(criarElemento("h4", "", titulo));

            let progresso = "Nenhuma tarefa cadastrada";
            if (materia.tarefas.length > 0) {
                progresso = `${contarConcluidas(materia.tarefas)} de ${materia.tarefas.length} tarefa(s) concluída(s)`;
            }
            bloco.appendChild(criarElemento("p", "progresso", progresso));

            for (const tarefa of materia.tarefas) {
                bloco.appendChild(criarItemTarefa(tarefa, false));
            }

            card.appendChild(bloco);
        }

        listaVisaoGeral.appendChild(card);
    }
}

// Aba Instituições
function exibirInstituicoes(instituicoes) {
    listaInstituicoes.textContent = "";

    if (instituicoes.length === 0) {
        listaInstituicoes.appendChild(criarElemento("p", "vazio", "Nenhuma instituição cadastrada ainda."));
        return;
    }

    for (const instituicao of instituicoes) {
        const card = criarElemento("article", "card");

        const topo = criarElemento("div", "card-topo");
        topo.appendChild(criarElemento("h3", "", instituicao.nome));
        topo.appendChild(criarSelo(nomeTipoInstituicao[instituicao.tipo], instituicao.tipo));
        card.appendChild(topo);

        card.appendChild(criarElemento("p", "detalhe", `${instituicao.materias.length} matéria(s)`));

        const acoes = criarElemento("div", "acoes");
        acoes.appendChild(criarBotaoAcao("Editar", "btn-editar", () => iniciarEdicaoInstituicao(instituicao)));
        acoes.appendChild(criarBotaoAcao("Excluir", "btn-excluir", () => confirmarExclusaoInstituicao(instituicao)));
        card.appendChild(acoes);

        listaInstituicoes.appendChild(card);
    }
}

// Aba Matérias
function exibirMaterias(materias) {
    listaMaterias.textContent = "";

    if (materias.length === 0) {
        listaMaterias.appendChild(criarElemento("p", "vazio", "Nenhuma matéria cadastrada ainda."));
        return;
    }

    for (const materia of materias) {
        const card = criarElemento("article", "card");

        const topo = criarElemento("div", "card-topo");
        topo.appendChild(criarElemento("h3", "", materia.nome));
        topo.appendChild(criarSelo(nomeTipoInstituicao[materia.instituicao.tipo], materia.instituicao.tipo));
        card.appendChild(topo);

        card.appendChild(criarElemento("p", "detalhe", `Instituição: ${materia.instituicao.nome}`));

        if (materia.professor) {
            card.appendChild(criarElemento("p", "detalhe", `Professor: ${materia.professor}`));
        }

        const acoes = criarElemento("div", "acoes");
        acoes.appendChild(criarBotaoAcao("Editar", "btn-editar", () => iniciarEdicaoMateria(materia)));
        acoes.appendChild(criarBotaoAcao("Excluir", "btn-excluir", () => confirmarExclusaoMateria(materia)));
        card.appendChild(acoes);

        listaMaterias.appendChild(card);
    }
}

// Aba Tarefas
function exibirTarefas(tarefas) {
    listaTarefas.textContent = "";

    if (tarefas.length === 0) {
        listaTarefas.appendChild(criarElemento("p", "vazio", "Nenhuma tarefa cadastrada ainda."));
        return;
    }

    for (const tarefa of tarefas) {
        listaTarefas.appendChild(criarItemTarefa(tarefa, true));
    }
}

// ================== CARREGAMENTO ==================

// Busca tudo na API e atualiza todas as telas
async function carregarDados() {
    mostrarStatus("Carregando dados...", false);

    try {
        const instituicoes = await listarInstituicoes();
        const materias = await listarMaterias();
        const tarefas = await listarTarefas();

        exibirVisaoGeral(instituicoes);
        exibirInstituicoes(instituicoes);
        exibirMaterias(materias);
        exibirTarefas(tarefas);

        // Atualiza as listas de escolha dos formulários
        preencherSelectInstituicoes(instituicoes);
        preencherSelectMaterias(materias);

        mostrarStatus("", false);
    } catch (erro) {
        mostrarStatus(erro.message, true);
    }
}

// ================== ABAS ==================

// Mostra só a seção escolhida e marca o botão da aba como ativo
function mostrarAba(idSecao) {
    for (const secao of secoes) {
        secao.classList.add("oculto");
    }
    document.getElementById(idSecao).classList.remove("oculto");

    for (const botao of botoesAba) {
        if (botao.dataset.aba === idSecao) {
            botao.classList.add("ativa");
        } else {
            botao.classList.remove("ativa");
        }
    }
}

for (const botao of botoesAba) {
    botao.addEventListener("click", () => {
        mostrarAba(botao.dataset.aba);
    });
}

// Ao abrir a página, carrega os dados
carregarDados();