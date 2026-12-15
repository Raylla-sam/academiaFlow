import type { ItemAcademico } from "../../dominio/itens/ItemAcademico";
import { el, formatarData, paraClasse } from "./ui";

// Situação do item, sempre perguntada ao domínio (polimorfismo)
function criarSelo(item: ItemAcademico): HTMLElement {
  if (item.estaAtrasado()) return el("span", "selo selo-atrasado", "Atrasada");
  if (item.estaConcluido()) return el("span", "selo selo-concluido", "Concluída");
  if (item.estaFixado()) return el("span", "selo selo-fixado", "📌 Fixado");
  if (item.estaPendente()) return el("span", "selo selo-pendente", "Pendente");
  return el("span", "selo", "Aviso");
}

export function criarCard(
  item: ItemAcademico,
  acoes: HTMLElement[] = [],
  aoClicar?: () => void
): HTMLElement {
  const card = el("article", `card card-${paraClasse(item.obterCategoria())}`);
  if (item.estaAtrasado()) card.classList.add("card-atrasado");
  if (item.estaConcluido()) card.classList.add("card-concluido");
  card.title = item.obterExibicaoFormatada();

  const topo = el("div", "card-topo");
  topo.append(el("span", "chip", item.obterCategoria()), criarSelo(item));

  const titulo = el("h3", "card-titulo", item.obterTitulo());
  const descricao = el("p", "card-descricao", item.obterDescricao());

  card.append(topo, titulo, descricao);

  const prazo = item.obterPrazo();
  if (prazo) {
    card.appendChild(el("p", "card-prazo", `Prazo: ${formatarData(prazo)}`));
  }

  if (acoes.length > 0) {
    const rodape = el("div", "card-acoes");
    rodape.append(...acoes);
    card.appendChild(rodape);
  }

  if (aoClicar) {
    card.classList.add("clicavel");
    card.addEventListener("click", aoClicar);
  }

  return card;
}