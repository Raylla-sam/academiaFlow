import { ItemAcademico } from "./ItemAcademico";
import { ErroDominio } from "../erros/ErroDominio";
import { inicioDoDia, fimDoDia, diasEntre } from "../util/datas";

export abstract class AtividadeComPrazo extends ItemAcademico {
  protected dataLimite: Date;
  protected concluida: boolean;
  protected dataConclusao?: Date;

  constructor(
    id: string,
    titulo: string,
    descricao: string,
    workspaceId: string,
    dataLimite: Date,
    dataCriacao?: Date
  ) {
    super(id, titulo, descricao, workspaceId, dataCriacao);

    if (Number.isNaN(dataLimite.getTime())) {
      throw new ErroDominio("A data limite informada é inválida.");
    }
    if (inicioDoDia(dataLimite) < inicioDoDia(this.obterDataCriacao())) {
      throw new ErroDominio("A data limite não pode ser anterior à data de criação.");
    }

    this.dataLimite = dataLimite;
    this.concluida = false;
  }
    public marcarComoConcluida(agora: Date = new Date()): void {
    if (this.concluida) {
      throw new ErroDominio("Esta atividade já está concluída.");
    }
    this.concluida = true;
    this.dataConclusao = agora;
  }

  public verificarSeAtrasada(agora: Date = new Date()): boolean {
    return !this.concluida && agora.getTime() > fimDoDia(this.dataLimite).getTime();
  } 
   
  public calcularDiasRestantes(agora: Date = new Date()): number {
    return diasEntre(inicioDoDia(agora), inicioDoDia(this.dataLimite));
  }

  // ---- Respostas reais para os ganchos de ItemAcademico ----

  public estaPendente(_agora?: Date): boolean {
    return !this.concluida;
  }

  public override estaConcluido(): boolean {
    return this.concluida;
  }

  public override estaAtrasado(agora: Date = new Date()): boolean {
    return this.verificarSeAtrasada(agora);
  }

  public override obterPrazo(): Date {
    return this.dataLimite;
  }

  public override obterDataConclusao(): Date | undefined {
    return this.dataConclusao;
  }

  public override contaComoAtividade(): boolean {
    return true;
   }
  
}