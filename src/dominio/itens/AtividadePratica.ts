import { AtividadeComPrazo } from "./AtividadeComPrazo";
import { ErroDominio } from "../erros/ErroDominio";
import type { Origem } from "../tipos/Origem";
import type { ItemChecklist } from "../tipos/ItemChecklist";
import type { ItemDTO } from "../tipos/dtos";

export class AtividadePratica extends AtividadeComPrazo {
  private origem: Origem;
  private checklist: ItemChecklist[];
  private linkEntrega?: string;

  constructor(
    id: string,
    titulo: string,
    descricao: string,
    workspaceId: string,
    dataLimite: Date,
    origem: Origem,
    linkEntrega?: string,
    dataCriacao?: Date
  ) {
    super(id, titulo, descricao, workspaceId, dataLimite, dataCriacao);
    this.origem = origem;
    this.checklist = [];
    const link = linkEntrega?.trim();
    this.linkEntrega = link ? link : undefined;
  }

  // ---------------- Checklist ----------------

  public adicionarPasso(descricao: string): void {
    const texto = descricao.trim();
    if (texto === "") {
      throw new ErroDominio("A descrição do passo não pode ser vazia.");
    }
    this.checklist.push({ descricao: texto, feita: false });
  }

  public marcarPasso(indice: number, feita: boolean): void {
    if (!Number.isInteger(indice) || indice < 0 || indice >= this.checklist.length) {
      throw new ErroDominio("Passo do checklist inexistente.");
    }
    this.checklist[indice] = { ...this.checklist[indice], feita };
  }

  public listarChecklist(): readonly ItemChecklist[] {
    return [...this.checklist];
  }

  public calcularProgressoChecklist(): number {
    if (this.checklist.length === 0) return 0;
    const feitos = this.checklist.filter((p) => p.feita).length;
    return (feitos / this.checklist.length) * 100;
  }

  // ---------------- Consultas ----------------

  public obterLinkEntrega(): string | undefined {
    return this.linkEntrega;
  }

  public override obterOrigem(): Origem {
    return this.origem;
  }

  // ---------------- Métodos abstratos de ItemAcademico ----------------

  public obterCategoria(): string {
    return "Atividade Prática";
  }

  public obterExibicaoFormatada(): string {
    const prazo = this.dataLimite.toLocaleDateString("pt-BR");
    let situacao: string;
    if (this.concluida) situacao = "concluída";
    else if (this.verificarSeAtrasada()) situacao = "ATRASADA";
    else situacao = "pendente";
    const origem = this.origem === "PROFESSOR" ? "Professor" : "Autoestudo";
    return `[${this.obterCategoria()}] ${this.obterTitulo()} — prazo ${prazo} (${situacao}) · ${origem}`;
  }

  public paraDTO(): ItemDTO {
    return {
      tipo: "ATIVIDADE_PRATICA",
      id: this.consultarIdentificador(),
      titulo: this.obterTitulo(),
      descricao: this.obterDescricao(),
      workspaceId: this.obterWorkspaceId(),
      dataCriacao: this.obterDataCriacao().toISOString(),
      dataLimite: this.dataLimite.toISOString(),
      concluida: this.concluida,
      dataConclusao: this.dataConclusao?.toISOString(),
      origem: this.origem,
      checklist: this.listarChecklist().map((p) => ({ ...p })),
      linkEntrega: this.linkEntrega,
    } as ItemDTO;
  }
}