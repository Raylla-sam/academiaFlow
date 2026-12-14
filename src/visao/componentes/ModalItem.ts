import { ItemAcademico } from "../../dominio/itens/ItemAcademico";

export function criarModal(
  item: ItemAcademico,
  conteudoExtra?: HTMLElement
): HTMLElement {
  const fundo = document.createElement("div");
  fundo.className = "modal-fundo";

  const janela = document.createElement("div");
  janela.className = "modal";

  const titulo = document.createElement("h2");
  titulo.textContent = item.obterTitulo();

  const descricao = document.createElement("p");
  descricao.textContent = item.obterDescricao();

  const fechar = document.createElement("button");
  fechar.textContent = "Fechar";
  fechar.addEventListener("click", () => fundo.remove());

  janela.appendChild(titulo);
  janela.appendChild(descricao);
  if (conteudoExtra) {
    janela.appendChild(conteudoExtra);
  }
  janela.appendChild(fechar);

  fundo.appendChild(janela);
  return fundo;
}