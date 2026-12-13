import type { ItemAcademico } from "../itens/ItemAcademico";
import type { CriterioOrdenacao } from "../contratos/CriterioOrdenacao";

export class OrdenarPorDataCadastro implements CriterioOrdenacao {
  comparar(a: ItemAcademico, b: ItemAcademico): number {
    return a.obterDataCriacao().getTime() - b.obterDataCriacao().getTime();
  }
}