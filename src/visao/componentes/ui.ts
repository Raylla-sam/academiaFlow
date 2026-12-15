import { mostrarAviso } from "./Toast";

// Cria um elemento HTML com classe e texto (atalho para document.createElement)
export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  classe: string = "",
  texto: string = ""
): HTMLElementTagNameMap[K] {
  const elemento = document.createElement(tag);
  if (classe) elemento.className = classe;
  if (texto) elemento.textContent = texto;
  return elemento;
}

export function botao(texto: string, classe: string, aoClicar: () => void): HTMLButtonElement {
  const b = el("button", `btn ${classe}`, texto);
  b.type = "button";
  b.addEventListener("click", (evento) => {
    evento.stopPropagation(); // não dispara o clique do card
    aoClicar();
  });
  return b;
}

export function formatarData(data: Date): string {
  return data.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
}

// Transforma "Atividade Prática" em "atividade-pratica" (usado só para escolher a cor)
export function paraClasse(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, "-");
}

// Executa uma ação do domínio. Se uma regra for violada, mostra o erro.
// Devolve true se deu certo.
export function executar(acao: () => void, aoMudar: () => void, sucesso?: string): boolean {
  try {
    acao();
    aoMudar();
    if (sucesso) mostrarAviso(sucesso, "sucesso");
    return true;
  } catch (erro) {
    mostrarAviso(erro instanceof Error ? erro.message : String(erro), "erro");
    return false;
  }
}

// Lê um campo de um formulário como texto
export function lerCampo(form: HTMLFormElement, nome: string): string {
  return String(new FormData(form).get(nome) ?? "").trim();
}