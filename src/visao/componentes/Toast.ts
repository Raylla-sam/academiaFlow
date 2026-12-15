// Pequenas mensagens que aparecem no canto da tela e somem sozinhas
export function mostrarAviso(texto: string, tipo: "sucesso" | "erro"): void {
  let area = document.getElementById("avisos");
  if (!area) {
    area = document.createElement("div");
    area.id = "avisos";
    document.body.appendChild(area);
  }

  const aviso = document.createElement("div");
  aviso.className = `aviso aviso-${tipo}`;
  aviso.textContent = texto;
  area.appendChild(aviso);

  setTimeout(() => aviso.classList.add("saindo"), 3000);
  setTimeout(() => aviso.remove(), 3400);
}