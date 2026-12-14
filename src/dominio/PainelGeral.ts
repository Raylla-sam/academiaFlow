import type { Estudante } from "./Estudante"; 
import type { ItemAcademico } from "./itens/ItemAcademico";
import { FiltroLembretesFixados} from "./filtros/FiltroLembretesFixados";
import { OrdenarPorPrazo } from "./ordenacao/OrdenarPorPrazo";
import { inicioDoDia , fimDoDia, somarDias} from "./util/datas";

export class PainelGeral { 
    private estudante: Estudante;
    
    constructor(estudante: Estudante) {
        this.estudante = estudante; 
    }

    proximosPrazos(dias: number = 7 , agora: Date = new Date()): ItemAcademico[] { 
        const limite = fimDoDia(somarDias(agora,dias));

        return this.estudante.listarTodosOsItens().filter((item) => { const prazo = item.obterPrazo(); return ( 
        item.contaComoAtividade() && !item.estaConcluido() && !item.estaAtrasado(agora) && prazo != undefined && prazo.getTime() <= limite.getTime()
        );
    })
    .sort((a,b) => new OrdenarPorPrazo().comparar(a,b));
    
    }   

    atividadesEmAtraso(agora: Date = new Date()): ItemAcademico[] { 
        return this.estudante.listarTodosOsItens().filter((item) => item.contaComoAtividade() && item.estaAtrasado(agora));
    }

    lembretesFixados(): ItemAcademico[] { 
        const filtro = new FiltroLembretesFixados(); 
        return this.estudante.listarTodosOsItens().filter((item) => filtro.aceita(item));   
    }

    concluidasNoPeriodo(inicio: Date, fim: Date): number { 
        return this.estudante.listarTodosOsItens().filter((item) => {
            const conclusao = item.obterDataConclusao(); return(
                item.contaComoAtividade() && item.estaConcluido() && conclusao != undefined && inicioDoDia(conclusao) >= inicio && fimDoDia(conclusao) <= fim
            );
        }).length;
    }

    pendentesPorDisciplina(): Map<string, number> {
        const resultado = new Map<string, number>();
        for (const workspace of this.estudante.listarWorkspaces()) {
            resultado.set(workspace.obterNome(), workspace.listarPendentes().length);
        }
        return resultado;
    }

} 