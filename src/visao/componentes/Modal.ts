import { el, botao } from "./ui";

export type Modal = {
  corpo: HTMLElement;
  fechar: () => void;
};

// Abre uma janela por cima da tela. Fecha no X, no Esc ou clicando fora.
export function abrirModal(titulo: string): Modal {
  const fundo = el("div", "modal-fundo");
  const janela = el("div", "modal");
  const topo = el("div", "modal-topo");
  const corpo = el("div", "modal-corpo");

  const fechar = (): void => {
    document.removeEventListener("keydown", aoTeclar);
    fundo.remove();
  };
  const aoTeclar = (evento: KeyboardEvent): void => {
    if (evento.key === "Escape") fechar();
  };

  topo.append(el("h2", "", titulo), botao("✕", "btn-icone", fechar));
  janela.append(topo, corpo);
  fundo.appendChild(janela);

  fundo.addEventListener("click", (evento) => {
    if (evento.target === fundo) fechar();
  });
  document.addEventListener("keydown", aoTeclar);
  document.body.appendChild(fundo);

  return { corpo, fechar };
}

// Janela de confirmação (substitui o confirm() do navegador)
export function confirmar(mensagem: string, textoBotao: string, aoConfirmar: () => void): void {
  const modal = abrirModal("Tem certeza?");
  const acoes = el("div", "modal-acoes");
  acoes.append(
    botao("Cancelar", "btn-secundario", modal.fechar),
    botao(textoBotao, "btn-perigo", () => {
      modal.fechar();
      aoConfirmar();
    })
  );
  modal.corpo.append(el("p", "", mensagem), acoes);
}