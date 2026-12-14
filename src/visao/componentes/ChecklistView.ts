import type { ItemChecklist } from "../../dominio/tipos/ItemChecklist";

export function criarChecklist(passos: readonly ItemChecklist[]): HTMLElement {
  const lista = document.createElement("ul");
  lista.className = "checklist";

  for (const passo of passos) {
    const linha = document.createElement("li");
    linha.className = "checklist-passo";

    const caixa = document.createElement("input");
    caixa.type = "checkbox";
    caixa.checked = passo.feita;
    caixa.disabled = true;

    const texto = document.createElement("span");
    texto.textContent = passo.descricao;

    linha.appendChild(caixa);
    linha.appendChild(texto);
    lista.appendChild(linha);
  }

  return lista;
}