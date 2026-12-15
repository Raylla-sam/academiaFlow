import type { ItemAcademico } from "../../dominio/itens/ItemAcademico";
import { AtividadeComPrazo } from "../../dominio/itens/AtividadeComPrazo";
import { AtividadePratica } from "../../dominio/itens/AtividadePratica";
import { TrabalhoEmGrupo } from "../../dominio/itens/TrabalhoEmGrupo";
import { Lembrete } from "../../dominio/itens/Lembrete";
import { abrirModal } from "./Modal";
import { criarChecklist } from "./ChecklistView";
import { el, botao, executar, formatarData, lerCampo } from "./ui";

// Botões de ação de um item (usados nos cards e na janela de detalhes)
export function criarAcoes(item: ItemAcademico, aoMudar: () => void): HTMLButtonElement[] {
  const acoes: HTMLButtonElement[] = [];

  if (item instanceof AtividadeComPrazo && !item.estaConcluido()) {
    acoes.push(
      botao("✓ Concluir", "btn-primario btn-pequeno", () =>
        executar(() => item.marcarComoConcluida(), aoMudar, "Atividade concluída!")
      )
    );
  }
  if (item instanceof Lembrete) {
    acoes.push(
      botao(item.estaFixado() ? "Desafixar" : "📌 Fixar", "btn-secundario btn-pequeno", () =>
        executar(() => item.alternarFixacao(), aoMudar)
      )
    );
  }

  return acoes;
}

function barraProgresso(percentual: number): HTMLElement {
  const barra = el("div", "progresso");
  const preenchido = el("div", "progresso-preenchido");
  preenchido.style.width = `${Math.round(percentual)}%`;
  barra.appendChild(preenchido);
  return barra;
}

function formularioPequeno(campos: string[][], textoBotao: string, aoEnviar: (form: HTMLFormElement) => void): HTMLFormElement {
  const form = el("form", "form-linha");
  for (const [nome, dica] of campos) {
    const entrada = el("input");
    entrada.name = nome;
    entrada.placeholder = dica;
    form.appendChild(entrada);
  }
  const enviar = el("button", "btn btn-secundario btn-pequeno", textoBotao);
  enviar.type = "submit";
  form.appendChild(enviar);
  form.addEventListener("submit", (evento) => {
    evento.preventDefault();
    aoEnviar(form);
  });
  return form;
}

// Parte específica de cada tipo de item
function detalhesEspecificos(item: ItemAcademico, aoMudar: () => void): HTMLElement {
  const area = el("div");

  if (item instanceof AtividadePratica) {
    const progresso = item.calcularProgressoChecklist();
    area.append(
      el("h3", "subtitulo", `Checklist · ${Math.round(progresso)}%`),
      barraProgresso(progresso),
      criarChecklist(item.listarChecklist(), (indice, feita) =>
        executar(() => item.marcarPasso(indice, feita), aoMudar)
      ),
      formularioPequeno([["passo", "Novo passo"]], "Adicionar", (form) =>
        executar(() => item.adicionarPasso(lerCampo(form, "passo")), aoMudar)
      )
    );
    const link = item.obterLinkEntrega();
    if (link) {
      const a = el("a", "link", "Abrir link de entrega ↗");
      a.href = link;
      a.target = "_blank";
      area.appendChild(a);
    }
  }

  if (item instanceof TrabalhoEmGrupo) {
    const progresso = item.calcularProgresso();
    area.append(
      el("p", "", `Seu papel: ${item.obterPapelDoAluno()}`),
      el("p", "", `Equipe: ${item.listarColegas().join(", ") || "—"}`),
      el("h3", "subtitulo", `Etapas · ${Math.round(progresso)}%`),
      barraProgresso(progresso)
    );
    const lista = el("ul", "checklist");
    item.listarEtapas().forEach((etapa, indice) => {
      const linha = el("li", "checklist-passo");
      linha.append(el("span", etapa.entregue ? "riscado" : "", `${etapa.titulo} — ${etapa.responsavel}`));
      if (!etapa.entregue) {
        linha.appendChild(
          botao("Entregar", "btn-secundario btn-pequeno", () =>
            executar(() => item.marcarEtapaComoEntregue(indice), aoMudar)
          )
        );
      } else {
        linha.appendChild(el("span", "selo selo-concluido", "Entregue"));
      }
      lista.appendChild(linha);
    });
    area.append(
      lista,
      formularioPequeno([["titulo", "Nova etapa"], ["responsavel", "Responsável"]], "Adicionar", (form) =>
        executar(() => item.adicionarEtapa(lerCampo(form, "titulo"), lerCampo(form, "responsavel")), aoMudar)
      )
    );
  }

  if (item instanceof Lembrete) {
    const aviso = item.obterDataAviso();
    area.append(
      el("p", "", `Etiqueta: ${item.obterEtiqueta()}`),
      el("p", "", aviso ? `Data do aviso: ${formatarData(aviso)}` : "Sem data de aviso")
    );
  }

  return area;
}

// Janela de detalhes. Ela se redesenha depois de cada ação.
export function abrirDetalhesItem(item: ItemAcademico, aoMudar: () => void): void {
  const modal = abrirModal(item.obterTitulo());

  const desenhar = (): void => {
    modal.corpo.innerHTML = "";
    const aoMudarAqui = (): void => {
      aoMudar();
      desenhar();
    };

    const prazo = item.obterPrazo();
    modal.corpo.append(
      el("span", "chip", item.obterCategoria()),
      el("p", "modal-descricao", item.obterDescricao()),
      el("p", "texto-suave", prazo ? `Prazo: ${formatarData(prazo)}` : `Criado em ${formatarData(item.obterDataCriacao())}`),
      detalhesEspecificos(item, aoMudarAqui)
    );

    const acoes = el("div", "modal-acoes");
    acoes.append(...criarAcoes(item, aoMudarAqui));
    modal.corpo.appendChild(acoes);
  };

  desenhar();
}