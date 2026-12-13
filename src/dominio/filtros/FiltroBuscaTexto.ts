import type { ItemAcademico } from "../itens/ItemAcademico";
import type { FiltroItem } from "../contratos/FiltroItem";

export class FiltroBuscaTexto implements FiltroItem {
  private palavra: string;

  constructor(palavra: string) {
    this.palavra = palavra;
  }

  aceita(item: ItemAcademico): boolean {
    return item.contemTexto(this.palavra);
  }
}