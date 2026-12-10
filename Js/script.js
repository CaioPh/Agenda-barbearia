
const API = "https://6b0f4f7ec997849d0c50a2ef.mockapi.io/nobrebarbearia/agendamentos";

const formulario = document.getElementById("form-agendamento");
const nome = document.getElementById("nome");
const servico = document.getElementById("servico");
const data = document.getElementById("data");
const horario = document.getElementById("horario");
const barbeiro = document.getElementById("barbeiros");
const lista = document.getElementById("lista-agendamentos");
const filtro = document.getElementById("filtro-servico");
const resumo = document.getElementById("resumo");
const mensagem = document.getElementById("mensagem");
const botaoCancelar = document.getElementById("btn-cancelar");
const botaoConfirmar = document.getElementById("btn-confirmar");
const botaoFiltrar = document.getElementById("btn-filtrar");

const preços = {
    corte: 30,
    barba: 25,
    combo: 50
};

let idEdicao = null;


// GET - Lista e filtrar agendamento

async function carregarAgendamentos() {

    try {
        const resposta = await fetch(API);

        if (!resposta.ok) {
            throw new Error("Erro ao buscar agendamentos");
        }

        const agendamentos = await resposta.json();

        if (!Array.isArray(agendamentos)) {
            throw new Error("Resposta inválida da API");
        }

        lista.innerHTML = "";

        const filtrados = filtro.value
            ? agendamentos.filter(function(agendamento) {
                return String(agendamento.servico).toLowerCase() === filtro.value.toLowerCase();
            })
            : agendamentos;

        const total = filtrados.reduce(function(soma, agendamento) {
            return soma + Number(agendamento.preco);
        }, 0);

        resumo.textContent =
            "Agendamentos: " + filtrados.length +
            " | Total: " + total.toLocaleString("pt-BR", {
                style: "currency", currency: "BRL"
            });

        if (filtrados.length === 0) {
            lista.textContent = "Nenhum agendamento encontrado.";
            return;
        }

        filtrados.forEach(function(agendamento) {

            const item = document.createElement("li");
            item.dataset.id = agendamento.id;

            item.textContent =
                "Nome: " + agendamento.nome +
                " | Serviço: " + agendamento.servico +
                " | Data: " + agendamento.data +
                " | Horário: " + agendamento.horario +
                " | Barbeiro: " + agendamento.barbeiro +
                " | Preço: R$ " + agendamento.preco + " ";

            const editar = document.createElement("button");
            editar.textContent = "Editar";
            editar.type = "button";

            editar.addEventListener("click", function() {
                buscarAgendamento(agendamento.id);
            });

            const excluir = document.createElement("button");
            excluir.textContent = "Excluir";
            excluir.type = "button";

            excluir.addEventListener("click", function() {
                excluirAgendamento(agendamento.id);
            });

            item.appendChild(editar);
            item.appendChild(excluir);
            lista.appendChild(item);
        });

    } catch (erro) {
        console.error(erro);
        mensagem.textContent = "Erro ao carregar agendamentos.";
    }
}

// GET POR ID - Buscar para editar

async function buscarAgendamento(id) {

    try {
        const resposta = await fetch(API + "/" + id);

        if (!resposta.ok) {
            throw new Error("Agendamento não encontrado");
        }

        const agendamento = await resposta.json();

        nome.value = agendamento.nome;
        servico.value = String(agendamento.servico).toLowerCase();
        data.value = agendamento.data;
        horario.value = agendamento.horario;
        barbeiro.value = agendamento.barbeiro;

        idEdicao = agendamento.id;

        botaoConfirmar.textContent = "Salvar edição";
        botaoCancelar.hidden = false;

        mensagem.textContent = "Editando agendamento.";

    } catch (erro) {
        console.error(erro);
        mensagem.textContent = "Erro ao buscar agendamento.";
    }
}

function finalizarEdicao() {

    idEdicao = null;
    botaoConfirmar.textContent = "Confirmar";
    botaoCancelar.hidden = true;

}

// POST E PUT - Cadastrar ou atualizar 

formulario.addEventListener("submit", async function(event) {

    event.preventDefault();
    mensagem.textContent = "";

    const servicoSelecionado = servico.value;

    if (
        !nome.value.trim() ||
        !servicoSelecionado ||
        !data.value ||
        !horario.value ||
        !barbeiro.value
    ) {
        mensagem.textContent = "Preencha todos os campos!";
        return;
    }

    const preco = preços[servicoSelecionado];

    if (!Number.isFinite(preco)) {
        mensagem.textContent = "Preço inválido.";
        return;
    }

    const agendamento = {
        nome: nome.value.trim(),
        servico: servicoSelecionado,
        data: data.value,
        horario: horario.value,
        barbeiro: barbeiro.value,
        preco: preco
    };

    const editando = idEdicao !== null;

    try {
        const resposta = await fetch(
            editando ? API + "/" + idEdicao : API,
            {
                method: editando ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(agendamento)
            }
        );

        if (!resposta.ok) {
            throw new Error("Erro ao salvar agendamento");
        }

        mensagem.textContent = editando
            ? "Agendamento atualizado com sucesso!"
            : "Agendamento cadastrado com sucesso!";

        formulario.reset();
        finalizarEdicao();
        filtro.value = "";

        await carregarAgendamentos();

    } catch (erro) {
        console.error(erro);
        mensagem.textContent = "Erro ao salvar agendamento.";
    }
});


// DELETE - Excluir agendamento 

async function excluirAgendamento(id) {

    if (!confirm("Deseja realmente excluir este agendamento?")) {
        return;
    }

    try {
        const resposta = await fetch(API + "/" + id, {
            method: "DELETE"
        });

        if (!resposta.ok) {
            throw new Error("Erro ao excluir agendamento");
        }

        if (idEdicao !== null && String(idEdicao) === String(id)) {
            formulario.reset();
            finalizarEdicao();
        }

        mensagem.textContent = "Agendamento excluído com sucesso!";

        await carregarAgendamentos();

    } catch (erro) {
        console.error(erro);
        mensagem.textContent = "Erro ao excluir agendamento.";
    }
}

// Cancelar edição

botaoCancelar.addEventListener("click", function() {

    formulario.reset();
    finalizarEdicao();

    mensagem.textContent = "Edição cancelada.";

});

// Filtrar agendamentos

botaoFiltrar.addEventListener("click", function() {
    carregarAgendamentos();
});

carregarAgendamentos();
