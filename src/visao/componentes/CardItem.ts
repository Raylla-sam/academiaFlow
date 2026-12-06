import { ItemAcademico } from "../../dominio/itens/ItemAcademico";

export function criarCard(item: ItemAcademico): HTMLElement {
  const card = document.createElement("article");
  card.className = "card";

  const resumo = document.createElement("p");
  resumo.className = "card-resumo";
  resumo.textContent = item.resumoBasico();

  card.appendChild(resumo);
  return card;
}