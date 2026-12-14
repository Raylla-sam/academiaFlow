import type { ItemAcademico } from "../itens/ItemAcademico";
import type { FiltroItem } from "../contratos/FiltroItem";

export class FiltroLembretesFixados implements FiltroItem {
  aceita(item: ItemAcademico): boolean {
    return item.estaFixado();
  }
}