import type { Workspace } from "../../dominio/Workspace";
import type { Estudante } from "../../dominio/Estudante";
import type { FiltroItem } from "../../dominio/contratos/FiltroItem";
import type { CriterioOrdenacao } from "../../dominio/contratos/CriterioOrdenacao";
import type { Origem } from "../../dominio/tipos/Origem";
import { FiltroPendentes } from "../../dominio/filtros/FiltroPendentes";
import { FiltroConcluidos } from "../../dominio/filtros/FiltroConcluidos";
import { FiltroLembretesFixados } from "../../dominio/filtros/FiltroLembretesFixados";
import { FiltroBuscaTexto } from "../../dominio/filtros/FiltroBuscaTexto";
import { OrdenarPorPrazo } from "../../dominio/ordenacao/OrdenarPorPrazo";
import { OrdenarPorDataCadastro } from "../../dominio/ordenacao/OrdenarPorDataCadastro";
import { OrdenarPorOrigem } from "../../dominio/ordenacao/OrdenarPorOrigem";
import { AtividadePratica } from "../../dominio/itens/AtividadePratica";
import { TrabalhoEmGrupo } from "../../dominio/itens/TrabalhoEmGrupo";
import { Lembrete } from "../../dominio/itens/Lembrete";
import { criarCard } from "../componentes/CardItem";
import { criarAcoes, abrirDetalhesItem } from "../componentes/ModalItem";
import { criarHero, criarSecao, criarVazio } from "../componentes/Hero";
import { abrirModal, confirmar } from "../componentes/Modal";
import { el, botao, executar, lerCampo } from "../componentes/ui";

// Escolhas do usuário (ficam guardadas quando a tela é redesenhada)
let filtroEscolhido = "TODOS";
let ordemEscolhida = "CADASTRO";
let textoBusca = "";

function escolherFiltro(valor: string): FiltroItem | undefined {
  if (valor === "PENDENTES") return new FiltroPendentes();
  if (valor === "CONCLUIDOS") return new FiltroConcluidos();
  if (valor === "FIXADOS") return new FiltroLembretesFixados();
  return undefined;
}

function escolherOrdem(valor: string): CriterioOrdenacao {
  if (valor === "PRAZO") return new OrdenarPorPrazo();
  if (valor === "ORIGEM") return new OrdenarPorOrigem();
  return new OrdenarPorDataCadastro();
}

// Desenha só a lista de cards (sem redesenhar a tela toda)
function desenharLista(destino: HTMLElement, workspace: Workspace, aoMudar: () => void): void {
  destino.innerHTML = "";

  const filtro = escolherFiltro(filtroEscolhido);
  const busca = new FiltroBuscaTexto(textoBusca);
  const itens = workspace
    .ordenar(escolherOrdem(ordemEscolhida))
    .filter((item) => (filtro ? filtro.aceita(item) : true) && busca.aceita(item));

  if (itens.length === 0) {
    destino.appendChild(criarVazio("Nenhum item encontrado."));
    return;
  }

  const g = el("div", "grade");
  for (const item of itens) {
    const remover = botao("Remover", "btn-fantasma btn-pequeno", () =>
      confirmar(`Remover "${item.obterTitulo()}"?`, "Remover", () =>
        executar(() => workspace.removerItem(item.obterId()), aoMudar, "Item removido.")
      )
    );
    g.appendChild(criarCard(item, [...criarAcoes(item, aoMudar), remover], () => abrirDetalhesItem(item, aoMudar)));
  }
  destino.appendChild(g);
}

function criarBarraFerramentas(aoAlterar: () => void): HTMLElement {
  const barra = el("div", "ferramentas");

  const chips = el("div", "chips");
  const opcoes = [["TODOS", "Todos"], ["PENDENTES", "Pendentes"], ["CONCLUIDOS", "Concluídas"], ["FIXADOS", "Fixados"]];
  for (const [valor, rotulo] of opcoes) {
    const chip = botao(rotulo, valor === filtroEscolhido ? "chip-filtro ativo" : "chip-filtro", () => {
      filtroEscolhido = valor;
      chips.querySelectorAll(".chip-filtro").forEach((c) => c.classList.remove("ativo"));
      chip.classList.add("ativo");
      aoAlterar();
    });
    chips.appendChild(chip);
  }

  const ordem = el("select", "campo");
  for (const [valor, rotulo] of [["CADASTRO", "Data de cadastro"], ["PRAZO", "Prazo mais próximo"], ["ORIGEM", "Origem"]]) {
    const opcao = el("option", "", rotulo);
    opcao.value = valor;
    opcao.selected = valor === ordemEscolhida;
    ordem.appendChild(opcao);
  }
  ordem.addEventListener("change", () => {
    ordemEscolhida = ordem.value;
    aoAlterar();
  });

  const busca = el("input", "campo campo-busca");
  busca.placeholder = "🔍 Buscar por título ou descrição";
  busca.value = textoBusca;
  busca.addEventListener("input", () => {
    textoBusca = busca.value;
    aoAlterar();
  });

  barra.append(chips, ordem, busca);
  return barra;
}

function abrirFormularioItem(workspace: Workspace, aoMudar: () => void): void {
  const modal = abrirModal("Novo item");
  const form = el("form", "formulario");
  form.innerHTML = `
    <div class="seletor-tipo">
      <label><input type="radio" name="tipo" value="ATIVIDADE" checked> Atividade</label>
      <label><input type="radio" name="tipo" value="TRABALHO"> Trabalho em grupo</label>
      <label><input type="radio" name="tipo" value="LEMBRETE"> Lembrete</label>
    </div>
    <label>Título <input name="titulo" placeholder="Ex.: Lista de exercícios 4"></label>
    <label>Descrição <textarea name="descricao" rows="2" placeholder="O que precisa ser feito?"></textarea></label>
    <label data-para="ATIVIDADE TRABALHO">Prazo <input name="prazo" type="date"></label>
    <label data-para="ATIVIDADE">Origem
      <select name="origem"><option value="PROFESSOR">Passada pelo professor</option><option value="AUTOESTUDO">Autoestudo</option></select>
    </label>
    <label data-para="TRABALHO">Seu papel <input name="papel" placeholder="Ex.: Front-end"></label>
    <label data-para="TRABALHO">Colegas <input name="colegas" placeholder="Separados por vírgula"></label>
    <label data-para="LEMBRETE">Etiqueta <input name="etiqueta" placeholder="Ex.: Aviso de Aula"></label>
    <label data-para="LEMBRETE">Data do aviso <input name="aviso" type="date"></label>
    <button type="submit" class="btn btn-primario">Adicionar</button>
  `;

  // Mostra só os campos do tipo escolhido
  const atualizarCampos = (): void => {
    const tipo = lerCampo(form, "tipo");
    form.querySelectorAll<HTMLElement>("[data-para]").forEach((campo) => {
      campo.hidden = !(campo.dataset.para ?? "").split(" ").includes(tipo);
    });
  };
  form.addEventListener("change", atualizarCampos);
  atualizarCampos();

  form.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const tipo = lerCampo(form, "tipo");
    const id = crypto.randomUUID();
    const codigo = workspace.obterCodigo();
    const titulo = lerCampo(form, "titulo");
    const descricao = lerCampo(form, "descricao");
    const prazo = new Date(lerCampo(form, "prazo") + "T23:59:00");

    const deuCerto = executar(
      () => {
        if (tipo === "LEMBRETE") {
          const aviso = lerCampo(form, "aviso");
          workspace.adicionarItem(
            new Lembrete(id, titulo, descricao, codigo, lerCampo(form, "etiqueta"), aviso ? new Date(aviso + "T08:00:00") : undefined)
          );
        } else if (tipo === "TRABALHO") {
          const colegas = lerCampo(form, "colegas").split(",").map((n) => n.trim()).filter((n) => n !== "");
          workspace.adicionarItem(new TrabalhoEmGrupo(id, titulo, descricao, codigo, prazo, lerCampo(form, "papel"), colegas));
        } else {
          const origem: Origem = lerCampo(form, "origem") === "AUTOESTUDO" ? "AUTOESTUDO" : "PROFESSOR";
          workspace.adicionarItem(new AtividadePratica(id, titulo, descricao, codigo, prazo, origem));
        }
      },
      aoMudar,
      "Item adicionado!"
    );
    if (deuCerto) modal.fechar();
  });

  modal.corpo.appendChild(form);
}

export function criarTelaWorkspace(workspace: Workspace, estudante: Estudante, aoMudar: () => void): HTMLElement {
  const tela = el("div", "tela");
  const taxa = Math.round(workspace.taxaConclusao());

  const detalhes = [workspace.obterCodigo(), `Prof. ${workspace.obterProfessor()}`, workspace.obterHorario(), workspace.obterSalaOuLink()]
    .filter((parte) => parte)
    .join(" · ");

  const progresso = el("div", "hero-progresso");
  const barra = el("div", "progresso progresso-claro");
  const preenchido = el("div", "progresso-preenchido");
  preenchido.style.width = `${taxa}%`;
  barra.appendChild(preenchido);
  progresso.append(el("span", "", `${taxa}% das atividades concluídas`), barra);

  const acoesHero = el("div", "hero-acoes");
  acoesHero.append(
    botao("+ Novo item", "btn-claro", () => abrirFormularioItem(workspace, aoMudar)),
    botao("Excluir disciplina", "btn-contorno", () =>
      confirmar(`Excluir "${workspace.obterNome()}" e todos os seus itens?`, "Excluir", () =>
        executar(() => estudante.removerWorkspace(workspace.obterCodigo()), aoMudar, "Disciplina excluída.")
      )
    )
  );

  const lista = el("div");
  desenharLista(lista, workspace, aoMudar);

  tela.append(
    criarHero(
      detalhes,
      workspace.obterNome(),
      "",
      [
        ["Atividades", workspace.totalAtividades()],
        ["Pendentes", workspace.listarPendentes().length],
        ["Concluídas", workspace.listarConcluidos().length],
        ["Atrasadas", workspace.listarAtrasados().length],
      ],
      [progresso, acoesHero]
    )
  );

  const corpo = el("div");
  corpo.append(criarBarraFerramentas(() => desenharLista(lista, workspace, aoMudar)), lista);

  const conteudo = el("main", "conteudo");
  conteudo.appendChild(criarSecao("Itens da disciplina", workspace.listar().length, corpo));

  tela.appendChild(conteudo);
  return tela;
}