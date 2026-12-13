import type { ItemAcademico } from "../itens/ItemAcademico";
import type { FiltroItem } from "../contratos/FiltroItem";

export class FiltroConcluidos implements FiltroItem {
  aceita(item: ItemAcademico): boolean {
    return item.contaComoAtividade() && item.estaConcluido();
  }
}