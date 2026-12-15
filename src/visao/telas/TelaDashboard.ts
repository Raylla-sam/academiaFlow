import type { PainelGeral } from "../../dominio/PainelGeral";
import type { Estudante } from "../../dominio/Estudante";
import type { ItemAcademico } from "../../dominio/itens/ItemAcademico";
import { Workspace } from "../../dominio/Workspace";
import { inicioDoDia, fimDoDia, somarDias } from "../../dominio/util/datas";
import { criarCard } from "../componentes/CardItem";
import { criarAcoes, abrirDetalhesItem } from "../componentes/ModalItem";
import { criarHero, criarSecao, criarVazio } from "../componentes/Hero";
import { abrirModal } from "../componentes/Modal";
import { el, botao, executar, lerCampo } from "../componentes/ui";

function grade(itens: ItemAcademico[], aoMudar: () => void, textoVazio: string): HTMLElement {
  if (itens.length === 0) return criarVazio(textoVazio);
  const g = el("div", "grade");
  for (const item of itens) {
    g.appendChild(criarCard(item, criarAcoes(item, aoMudar), () => abrirDetalhesItem(item, aoMudar)));
  }
  return g;
}

function cartoesDisciplinas(estudante: Estudante, irPara: (codigo: string) => void): HTMLElement {
  const workspaces = estudante.listarWorkspaces();
  if (workspaces.length === 0) return criarVazio("Nenhuma disciplina cadastrada ainda.");

  const g = el("div", "grade");
  for (const ws of workspaces) {
    const card = el("article", "card card-disciplina clicavel");
    const taxa = Math.round(ws.taxaConclusao());

    const barra = el("div", "progresso");
    const preenchido = el("div", "progresso-preenchido");
    preenchido.style.width = `${taxa}%`;
    barra.appendChild(preenchido);

    card.append(
      el("span", "chip", ws.obterCodigo()),
      el("h3", "card-titulo", ws.obterNome()),
      el("p", "card-descricao", `Prof. ${ws.obterProfessor()}`),
      barra,
      el("p", "card-prazo", `${taxa}% concluído · ${ws.listarPendentes().length} pendente(s)`)
    );
    card.addEventListener("click", () => irPara(ws.obterCodigo()));
    g.appendChild(card);
  }
  return g;
}

function abrirFormularioDisciplina(estudante: Estudante, aoMudar: () => void): void {
  const modal = abrirModal("Nova disciplina");
  const form = el("form", "formulario");
  form.innerHTML = `
    <label>Código <input name="codigo" placeholder="ADS0304"></label>
    <label>Nome <input name="nome" placeholder="Programação Orientada a Objetos"></label>
    <label>Professor <input name="professor" placeholder="Nome do docente"></label>
    <label>Sala ou link <input name="salaOuLink" placeholder="Opcional"></label>
    <label>Horário <input name="horario" placeholder="Opcional"></label>
    <button type="submit" class="btn btn-primario">Adicionar disciplina</button>
  `;
  form.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const deuCerto = executar(
      () =>
        estudante.adicionarWorkspace(
          new Workspace(
            lerCampo(form, "codigo"),
            lerCampo(form, "nome"),
            lerCampo(form, "professor"),
            lerCampo(form, "salaOuLink") || undefined,
            lerCampo(form, "horario") || undefined
          )
        ),
      aoMudar,
      "Disciplina adicionada!"
    );
    if (deuCerto) modal.fechar();
  });
  modal.corpo.appendChild(form);
}

export function criarTelaDashboard(
  painel: PainelGeral,
  estudante: Estudante,
  aoMudar: () => void,
  irPara: (codigo: string) => void
): HTMLElement {
  const tela = el("div", "tela");
  const hoje = new Date();
  const fim = fimDoDia(hoje);

  const atrasadas = painel.atividadesEmAtraso();
  const proximos = painel.proximosPrazos();
  const fixados = painel.lembretesFixados();
  const semana = painel.concluidasNoPeriodo(inicioDoDia(somarDias(hoje, -7)), fim);
  const mes = painel.concluidasNoPeriodo(inicioDoDia(somarDias(hoje, -30)), fim);

  const subtitulo = el(
    "p",
    "hero-subtitulo",
    `${estudante.listarWorkspaces().length} disciplinas no semestre. Veja o que vence primeiro e o que já passou do prazo.`
  );
  const botaoNova = botao("+ Nova disciplina", "btn-claro", () => abrirFormularioDisciplina(estudante, aoMudar));

  const conteudo = el("main", "conteudo");
  if (atrasadas.length > 0) {
    const secao = criarSecao("Em atraso", atrasadas.length, grade(atrasadas, aoMudar, ""));
    secao.classList.add("secao-alerta");
    conteudo.appendChild(secao);
  }
  conteudo.append(
    criarSecao("Próximos prazos", proximos.length, grade(proximos, aoMudar, "Nada vence nos próximos 7 dias. 🎉")),
    criarSecao("Mural de lembretes", fixados.length, grade(fixados, aoMudar, "Nenhum lembrete fixado.")),
    criarSecao("Disciplinas", null, cartoesDisciplinas(estudante, irPara))
  );

  tela.append(
    criarHero(
      `Semestre letivo · Olá, ${estudante.obterNome()}`,
      "Seu painel",
      "acadêmico",
      [["Em atraso", atrasadas.length], ["Próximos 7 dias", proximos.length], ["Concluídas na semana", semana], ["Concluídas no mês", mes]],
      [subtitulo, botaoNova]
    ),
    conteudo
  );

  return tela;
}