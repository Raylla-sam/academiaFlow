import type { ItemChecklist } from "../../dominio/tipos/ItemChecklist";
import { el } from "./ui";

// Lista de passos com caixas de marcar.
// Quando o usuário marca/desmarca, chama aoMarcar(indice, feita).
export function criarChecklist(
  passos: readonly ItemChecklist[],
  aoMarcar: (indice: number, feita: boolean) => void
): HTMLElement {
  const lista = el("ul", "checklist");

  passos.forEach((passo, indice) => {
    const linha = el("li", "checklist-passo");
    const rotulo = el("label");

    const caixa = el("input");
    caixa.type = "checkbox";
    caixa.checked = passo.feita;
    caixa.addEventListener("change", () => aoMarcar(indice, caixa.checked));

    rotulo.append(caixa, el("span", "", passo.descricao));
    linha.appendChild(rotulo);
    lista.appendChild(linha);
  });

  if (passos.length === 0) {
    lista.appendChild(el("li", "vazio-pequeno", "Nenhum passo ainda."));
  }

  return lista;
}