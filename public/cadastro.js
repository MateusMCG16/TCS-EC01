class Aluno {
  constructor({ nome, idade, curso, notaFinal }) {
    this.nome = nome;
    this.idade = idade;
    this.curso = curso;
    this.notaFinal = notaFinal;
  }

  isAprovado() {
    return this.notaFinal >= 7;
  }

  toString() {
    return `${this.nome}, ${this.idade} anos, curso de ${this.curso}, nota final ${this.notaFinal}`;
  }
}

const alunos = [];
let alunoEmEdicao = null;

const formulario = document.querySelector("#form-aluno");
const nome = document.querySelector("#nome");
const idade = document.querySelector("#idade");
const curso = document.querySelector("#curso");
const notaFinal = document.querySelector("#nota-final");
const botaoSalvar = document.querySelector("#salvar");
const botaoCancelar = document.querySelector("#cancelar");
const listaAlunos = document.querySelector("#lista-alunos");
const listaAprovados = document.querySelector("#alunos-aprovados");
const mediaNotas = document.querySelector("#media-notas");
const mediaIdades = document.querySelector("#media-idades");
const listaNomes = document.querySelector("#nomes-ordenados");
const listaPorCurso = document.querySelector("#quantidade-por-curso");
const cursos = Array.from(curso.options, (opcao) => opcao.value).filter(Boolean);
const formatoMedia = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function limparFormulario() {
  alunoEmEdicao = null;
  formulario.reset();
  botaoSalvar.textContent = "Cadastrar";
  botaoCancelar.hidden = true;
}

function editarAluno(aluno) {
  alunoEmEdicao = aluno;
  nome.value = aluno.nome;
  idade.value = aluno.idade;
  curso.value = aluno.curso;
  notaFinal.value = aluno.notaFinal;
  botaoSalvar.textContent = "Salvar alterações";
  botaoCancelar.hidden = false;
  nome.focus();
}

const salvarAluno = (dados) => {
  if (alunoEmEdicao) {
    Object.assign(alunoEmEdicao, dados);
    console.log("Aluno editado: " + alunoEmEdicao.toString());
  } else {
    const aluno = new Aluno(dados);
    alunos.push(aluno);
    console.log("Aluno cadastrado: " + aluno.toString());
  }

  limparFormulario();
  renderizarAlunos();
  renderizarRelatorios();
  nome.focus();
};

const excluirAluno = (aluno) => {
  alunos.splice(alunos.indexOf(aluno), 1);
  if (alunoEmEdicao === aluno) {
    limparFormulario();
  }
  renderizarAlunos();
  renderizarRelatorios();
  console.log("Aluno excluído: " + aluno.toString());
};

function renderizarAlunos() {
  listaAlunos.replaceChildren();

  for (const aluno of alunos) {
    const linha = listaAlunos.insertRow();
    for (const dado of [aluno.nome, aluno.idade, aluno.curso, aluno.notaFinal]) {
      linha.insertCell().textContent = dado;
    }

    const botaoEditar = document.createElement("button");
    botaoEditar.type = "button";
    botaoEditar.textContent = "Editar";
    botaoEditar.addEventListener("click", function () {
      editarAluno(aluno);
    });

    const botaoExcluir = document.createElement("button");
    botaoExcluir.type = "button";
    botaoExcluir.textContent = "Excluir";
    botaoExcluir.addEventListener("click", function () {
      excluirAluno(aluno);
    });

    linha.insertCell().append(botaoEditar, " ", botaoExcluir);
  }
}

function renderizarLista(lista, itens) {
  lista.replaceChildren();
  itens.forEach((texto) => {
    const item = document.createElement("li");
    item.textContent = texto;
    lista.append(item);
  });
}

function calcularMedia(atributo) {
  if (alunos.length === 0) {
    return "Sem alunos cadastrados";
  }

  const total = alunos.reduce((soma, aluno) => soma + aluno[atributo], 0);
  return formatoMedia.format(total / alunos.length);
}

function renderizarRelatorios() {
  const aprovados = alunos
    .filter((aluno) => aluno.isAprovado())
    .map((aluno) => aluno.toString());
  const nomes = alunos
    .map((aluno) => aluno.nome)
    .sort((primeiro, segundo) => primeiro.localeCompare(segundo, "pt-BR"));
  const quantidadePorCurso = Object.fromEntries(cursos.map((curso) => [curso, 0]));
  alunos.forEach((aluno) => {
    quantidadePorCurso[aluno.curso] += 1;
  });

  renderizarLista(listaAprovados, aprovados.length ? aprovados : ["Nenhum aluno aprovado"]);
  mediaNotas.textContent = calcularMedia("notaFinal");
  mediaIdades.textContent = calcularMedia("idade");
  renderizarLista(listaNomes, nomes.length ? nomes : ["Sem alunos cadastrados"]);
  renderizarLista(listaPorCurso, cursos.map((curso) => `${curso}: ${quantidadePorCurso[curso]}`));
}

formulario.addEventListener("submit", function (evento) {
  evento.preventDefault();

  const nomeAluno = nome.value.trim();
  if (!nomeAluno) {
    nome.value = "";
    nome.reportValidity();
    return;
  }

  salvarAluno({
    nome: nomeAluno,
    idade: idade.valueAsNumber,
    curso: curso.value,
    notaFinal: notaFinal.valueAsNumber,
  });
});

botaoCancelar.addEventListener("click", function () {
  limparFormulario();
  nome.focus();
});

renderizarRelatorios();
