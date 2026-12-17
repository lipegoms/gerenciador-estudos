// Cadastro, edição e exclusão (formulários e botões de ação)

// ================== ELEMENTOS DOS FORMULÁRIOS ==================

// Instituição
const formInstituicao = document.getElementById("form-instituicao");
const tituloFormInstituicao = document.getElementById("titulo-form-instituicao");
const inputInstituicaoNome = document.getElementById("input-instituicao-nome");
const selectInstituicaoTipo = document.getElementById("select-instituicao-tipo");
const btnCancelarInstituicao = document.getElementById("btn-cancelar-instituicao");

// Matéria
const formMateria = document.getElementById("form-materia");
const tituloFormMateria = document.getElementById("titulo-form-materia");
const inputMateriaNome = document.getElementById("input-materia-nome");
const inputMateriaProfessor = document.getElementById("input-materia-professor");
const selectMateriaInstituicao = document.getElementById("select-materia-instituicao");
const btnCancelarMateria = document.getElementById("btn-cancelar-materia");

// Tarefa
const formTarefa = document.getElementById("form-tarefa");
const tituloFormTarefa = document.getElementById("titulo-form-tarefa");
const inputTarefaTitulo = document.getElementById("input-tarefa-titulo");
const inputTarefaDescricao = document.getElementById("input-tarefa-descricao");
const selectTarefaMateria = document.getElementById("select-tarefa-materia");
const selectTarefaTipo = document.getElementById("select-tarefa-tipo");
const selectTarefaPrioridade = document.getElementById("select-tarefa-prioridade");
const selectTarefaStatus = document.getElementById("select-tarefa-status");
const inputTarefaData = document.getElementById("input-tarefa-data");
const btnCancelarTarefa = document.getElementById("btn-cancelar-tarefa");

// Guardam o ID do item que está sendo editado (null = está cadastrando um novo)
let idInstituicaoEmEdicao = null;
let idMateriaEmEdicao = null;
let idTarefaEmEdicao = null;

// ================== SELECTS (listas de escolha) ==================

// Cria uma opção para colocar dentro de um select
function criarOpcao(valor, texto) {
    const opcao = criarElemento("option", "", texto);
    opcao.value = valor;
    return opcao;
}

// Preenche o select de instituições (formulário de matéria)
function preencherSelectInstituicoes(instituicoes) {
    const valorAtual = selectMateriaInstituicao.value;

    let textoPadrao = "Selecione a instituição...";
    if (instituicoes.length === 0) {
        textoPadrao = "Cadastre uma instituição primeiro";
    }

    selectMateriaInstituicao.textContent = "";
    selectMateriaInstituicao.appendChild(criarOpcao("", textoPadrao));
    for (const instituicao of instituicoes) {
        selectMateriaInstituicao.appendChild(criarOpcao(instituicao.id, instituicao.nome));
    }

    // Mantém a escolha que estava marcada (se ela ainda existir)
    selectMateriaInstituicao.value = valorAtual;
    if (selectMateriaInstituicao.selectedIndex === -1) {
        selectMateriaInstituicao.selectedIndex = 0;
    }
}

// Preenche o select de matérias (formulário de tarefa)
function preencherSelectMaterias(materias) {
    const valorAtual = selectTarefaMateria.value;

    let textoPadrao = "Selecione a matéria...";
    if (materias.length === 0) {
        textoPadrao = "Cadastre uma matéria primeiro";
    }

    selectTarefaMateria.textContent = "";
    selectTarefaMateria.appendChild(criarOpcao("", textoPadrao));
    for (const materia of materias) {
        selectTarefaMateria.appendChild(criarOpcao(materia.id, `${materia.nome} · ${materia.instituicao.nome}`));
    }

    selectTarefaMateria.value = valorAtual;
    if (selectTarefaMateria.selectedIndex === -1) {
        selectTarefaMateria.selectedIndex = 0;
    }
}

// ================== INSTITUIÇÕES ==================

// Limpa o formulário e volta para o modo "nova instituição"
function limparFormInstituicao() {
    formInstituicao.reset();
    idInstituicaoEmEdicao = null;
    tituloFormInstituicao.textContent = "Nova instituição";
    btnCancelarInstituicao.classList.add("oculto");
}

// Preenche o formulário com os dados da instituição escolhida (modo edição)
function iniciarEdicaoInstituicao(instituicao) {
    idInstituicaoEmEdicao = instituicao.id;
    inputInstituicaoNome.value = instituicao.nome;
    selectInstituicaoTipo.value = instituicao.tipo;
    tituloFormInstituicao.textContent = "Editar instituição";
    btnCancelarInstituicao.classList.remove("oculto");
    inputInstituicaoNome.focus();
}

// Pede confirmação e exclui a instituição
async function confirmarExclusaoInstituicao(instituicao) {
    const confirmou = confirm(`Excluir a instituição "${instituicao.nome}"? As matérias e tarefas dela também serão apagadas.`);
    if (!confirmou) {
        return;
    }

    try {
        await excluirInstituicao(instituicao.id);
        if (idInstituicaoEmEdicao === instituicao.id) {
            limparFormInstituicao();
        }
        await carregarDados();
        mostrarStatus("Instituição excluída com sucesso!", false);
    } catch (erro) {
        mostrarStatus(erro.message, true);
    }
}

// Salvar (cadastrar ou atualizar)
formInstituicao.addEventListener("submit", async (event) => {
    event.preventDefault();

    const dados = {
        nome: inputInstituicaoNome.value,
        tipo: selectInstituicaoTipo.value
    };

    try {
        if (idInstituicaoEmEdicao === null) {
            await criarInstituicao(dados);
        } else {
            await atualizarInstituicao(idInstituicaoEmEdicao, dados);
        }
        limparFormInstituicao();
        await carregarDados();
        mostrarStatus("Instituição salva com sucesso!", false);
    } catch (erro) {
        mostrarStatus(erro.message, true);
    }
});

btnCancelarInstituicao.addEventListener("click", limparFormInstituicao);

// ================== MATÉRIAS ==================

// Limpa o formulário e volta para o modo "nova matéria"
function limparFormMateria() {
    formMateria.reset();
    idMateriaEmEdicao = null;
    tituloFormMateria.textContent = "Nova matéria";
    btnCancelarMateria.classList.add("oculto");
}

// Preenche o formulário com os dados da matéria escolhida (modo edição)
function iniciarEdicaoMateria(materia) {
    idMateriaEmEdicao = materia.id;
    inputMateriaNome.value = materia.nome;
    inputMateriaProfessor.value = materia.professor || "";
    selectMateriaInstituicao.value = materia.instituicaoId;
    tituloFormMateria.textContent = "Editar matéria";
    btnCancelarMateria.classList.remove("oculto");
    inputMateriaNome.focus();
}

// Pede confirmação e exclui a matéria
async function confirmarExclusaoMateria(materia) {
    const confirmou = confirm(`Excluir a matéria "${materia.nome}"? As tarefas dela também serão apagadas.`);
    if (!confirmou) {
        return;
    }

    try {
        await excluirMateria(materia.id);
        if (idMateriaEmEdicao === materia.id) {
            limparFormMateria();
        }
        await carregarDados();
        mostrarStatus("Matéria excluída com sucesso!", false);
    } catch (erro) {
        mostrarStatus(erro.message, true);
    }
}

// Salvar (cadastrar ou atualizar)
formMateria.addEventListener("submit", async (event) => {
    event.preventDefault();

    const dados = {
        nome: inputMateriaNome.value,
        professor: inputMateriaProfessor.value,
        instituicaoId: Number(selectMateriaInstituicao.value)
    };

    try {
        if (idMateriaEmEdicao === null) {
            await criarMateria(dados);
        } else {
            await atualizarMateria(idMateriaEmEdicao, dados);
        }
        limparFormMateria();
        await carregarDados();
        mostrarStatus("Matéria salva com sucesso!", false);
    } catch (erro) {
        mostrarStatus(erro.message, true);
    }
});

btnCancelarMateria.addEventListener("click", limparFormMateria);

// ================== TAREFAS ==================

// Limpa o formulário e volta para o modo "nova tarefa"
function limparFormTarefa() {
    formTarefa.reset();
    idTarefaEmEdicao = null;
    tituloFormTarefa.textContent = "Nova tarefa";
    btnCancelarTarefa.classList.add("oculto");
}

// Preenche o formulário com os dados da tarefa escolhida (modo edição)
function iniciarEdicaoTarefa(tarefa) {
    idTarefaEmEdicao = tarefa.id;
    inputTarefaTitulo.value = tarefa.titulo;
    inputTarefaDescricao.value = tarefa.descricao || "";
    selectTarefaMateria.value = tarefa.materiaId;
    selectTarefaTipo.value = tarefa.tipo;
    selectTarefaPrioridade.value = tarefa.prioridade;
    selectTarefaStatus.value = tarefa.status;

    // O campo de data precisa do formato AAAA-MM-DD (os 10 primeiros caracteres)
    if (tarefa.dataEntrega) {
        inputTarefaData.value = tarefa.dataEntrega.slice(0, 10);
    } else {
        inputTarefaData.value = "";
    }

    tituloFormTarefa.textContent = "Editar tarefa";
    btnCancelarTarefa.classList.remove("oculto");
    inputTarefaTitulo.focus();
}

// Pede confirmação e exclui a tarefa
async function confirmarExclusaoTarefa(tarefa) {
    const confirmou = confirm(`Excluir a tarefa "${tarefa.titulo}"?`);
    if (!confirmou) {
        return;
    }

    try {
        await excluirTarefa(tarefa.id);
        if (idTarefaEmEdicao === tarefa.id) {
            limparFormTarefa();
        }
        await carregarDados();
        mostrarStatus("Tarefa excluída com sucesso!", false);
    } catch (erro) {
        mostrarStatus(erro.message, true);
    }
}

// Botões "Concluir" e "Reabrir": muda só o status, usando o PATCH
async function alterarStatusTarefa(tarefa, novoStatus) {
    try {
        await atualizarParcialTarefa(tarefa.id, { status: novoStatus });
        await carregarDados();
        mostrarStatus("Status da tarefa atualizado!", false);
    } catch (erro) {
        mostrarStatus(erro.message, true);
    }
}

// Salvar (cadastrar ou atualizar)
formTarefa.addEventListener("submit", async (event) => {
    event.preventDefault();

    const dados = {
        titulo: inputTarefaTitulo.value,
        descricao: inputTarefaDescricao.value,
        tipo: selectTarefaTipo.value,
        prioridade: selectTarefaPrioridade.value,
        status: selectTarefaStatus.value,
        dataEntrega: inputTarefaData.value || null,
        materiaId: Number(selectTarefaMateria.value)
    };

    try {
        if (idTarefaEmEdicao === null) {
            await criarTarefa(dados);
        } else {
            await atualizarTarefa(idTarefaEmEdicao, dados);
        }
        limparFormTarefa();
        await carregarDados();
        mostrarStatus("Tarefa salva com sucesso!", false);
    } catch (erro) {
        mostrarStatus(erro.message, true);
    }
});

btnCancelarTarefa.addEventListener("click", limparFormTarefa);