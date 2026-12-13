import type { ItemAcademico } from "../itens/ItemAcademico";
import type { FiltroItem } from "../contratos/FiltroItem";

export class FiltroPendentes implements FiltroItem {
  aceita(item: ItemAcademico): boolean {
    return item.contaComoAtividade() && item.estaPendente();
  }
}