import type { ItemAcademico } from "../itens/ItemAcademico";
import type { CriterioOrdenacao } from "../contratos/CriterioOrdenacao";

export class OrdenarPorPrazo implements CriterioOrdenacao {
  comparar(a: ItemAcademico, b: ItemAcademico): number {
    const prazoA = a.obterPrazo();
    const prazoB = b.obterPrazo();

    if (prazoA == undefined && prazoB == undefined) return 0;
    if (prazoA == undefined) return 1;
    if (prazoB == undefined) return -1;
    return prazoA.getTime() - prazoB.getTime();
  }
}