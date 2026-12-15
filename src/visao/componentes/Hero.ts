import { el } from "./ui";

// Faixa azul do topo de cada tela, com título grande e números
export function criarHero(
  rotulo: string,
  titulo: string,
  destaque: string,
  numeros: [string, number][],
  extras: HTMLElement[] = []
): HTMLElement {
  const hero = el("header", "hero");
  const conteudo = el("div", "hero-conteudo");

  const h1 = el("h1", "hero-titulo", titulo + " ");
  if (destaque) h1.appendChild(el("mark", "", destaque));

  const estatisticas = el("div", "estatisticas");
  for (const [nome, valor] of numeros) {
    const bloco = el("div", "estatistica");
    bloco.append(el("span", "estatistica-nome", nome), el("strong", "estatistica-valor", String(valor)));
    estatisticas.appendChild(bloco);
  }

  conteudo.append(el("p", "hero-rotulo", rotulo), h1, ...extras, estatisticas);
  hero.appendChild(conteudo);
  return hero;
}

export function criarSecao(titulo: string, quantidade: number | null, conteudo: HTMLElement): HTMLElement {
  const secao = el("section", "secao");
  const cabecalho = el("div", "secao-cabecalho");
  cabecalho.appendChild(el("h2", "secao-titulo", titulo));
  if (quantidade !== null) cabecalho.appendChild(el("span", "contador", String(quantidade)));
  secao.append(cabecalho, conteudo);
  return secao;
}

export function criarVazio(texto: string): HTMLElement {
  return el("div", "vazio", texto);
}