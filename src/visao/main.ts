import { RepositorioLocalStorage } from "./RepositorioLocalStorage";
import { FabricaItens } from "../dominio/FabricaItens";
import { PainelGeral } from "../dominio/PainelGeral";
import type { Estudante } from "../dominio/Estudante";
import type { EstudanteDTO } from "../dominio/tipos/dtos";
import { criarTelaDashboard } from "./telas/TelaDashboard";
import { criarTelaWorkspace } from "./telas/TelaWorkspace";
import { el } from "./componentes/ui";

const repositorio = new RepositorioLocalStorage();
let estudante: Estudante;
let telaAtual = "PAINEL"; // "PAINEL" ou o código de um workspace

// 1) Carrega o que foi salvo; se não houver nada, usa os dados iniciais
async function carregarEstudante(): Promise<Estudante> {
  const salvo = repositorio.carregar();
  if (salvo) return salvo;

  const resposta = await fetch("/dados-iniciais.json");
  const dados = (await resposta.json()) as EstudanteDTO;
  const novo = FabricaItens.criarEstudante(dados);
  repositorio.salvar(novo);
  return novo;
}

// 2) Chamado pelas telas sempre que o usuário muda algo
function aoMudar(): void {
  repositorio.salvar(estudante);
  renderizar();
}

function irPara(tela: string): void {
  telaAtual = tela;
  renderizar();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// 3) Barra do topo: logo + uma aba para o painel e uma para cada disciplina
function criarMenu(): HTMLElement {
  const barra = el("nav", "barra-topo");

  const logo = el("button", "logo");
  logo.append(el("span", "logo-marca"), el("span", "", "AcademiaFlow"));
  logo.addEventListener("click", () => irPara("PAINEL"));

  const abas = el("div", "abas");
  const criarAba = (texto: string, destino: string): void => {
    const aba = el("button", destino === telaAtual ? "aba ativa" : "aba", texto);
    aba.addEventListener("click", () => irPara(destino));
    abas.appendChild(aba);
  };

  criarAba("Painel", "PAINEL");
  for (const workspace of estudante.listarWorkspaces()) {
    criarAba(workspace.obterNome(), workspace.obterCodigo());
  }

  barra.append(logo, abas);
  return barra;
}

// 4) Desenha a tela inteira de novo
function renderizar(): void {
  const app = document.getElementById("app");
  if (!app) return;

  // Se a disciplina aberta foi excluída, volta para o painel
  const workspace = estudante.buscarWorkspace(telaAtual);
  if (!workspace) telaAtual = "PAINEL";

  app.innerHTML = "";
  app.appendChild(criarMenu());

  if (workspace) {
    app.appendChild(criarTelaWorkspace(workspace, estudante, aoMudar));
  } else {
    app.appendChild(criarTelaDashboard(new PainelGeral(estudante), estudante, aoMudar, irPara));
  }
}

// 5) Ponto de partida
carregarEstudante()
  .then((carregado) => {
    estudante = carregado;
    renderizar();
  })
  .catch((erro) => {
    console.error(erro);
    const app = document.getElementById("app");
    if (app) app.textContent = "Erro ao carregar os dados. Veja o console (F12).";
  });