import type { ItemAcademico } from "../itens/ItemAcademico";
import type { Origem } from "../tipos/Origem";
import type { CriterioOrdenacao } from "../contratos/CriterioOrdenacao";

export class OrdenarPorOrigem implements CriterioOrdenacao {
  comparar(a: ItemAcademico, b: ItemAcademico): number {
    return this.posicao(a.obterOrigem()) - this.posicao(b.obterOrigem());
  }

  private posicao(origem: Origem | undefined): number {
    if (origem == "PROFESSOR") return 0;
    if (origem == "AUTOESTUDO") return 1;
    return 2;
  }
}