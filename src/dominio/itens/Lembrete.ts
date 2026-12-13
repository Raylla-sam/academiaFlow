import { ErroDominio } from "../erros/ErroDominio";
import { ItemDTO, LembreteDTO } from "../tipos/dtos";
import { ItemAcademico } from "./ItemAcademico";

export class Lembrete extends ItemAcademico {
    private dataAviso: Date | undefined;
    private fixado: boolean;
    private etiqueta: string;
    private arquivado: boolean;

    constructor(
        id: string,
        titulo: string,
        descricao: string,
        workspaceId: string,
        etiqueta: string,
        dataAviso?: Date,
        fixado: boolean = false,
        arquivado: boolean = false,
        dataCriacao?: Date
    ) {
        super(id, titulo, descricao, workspaceId, dataCriacao);
        this.etiqueta = this.validarEtiqueta(etiqueta);
        this.dataAviso = dataAviso ? new Date(dataAviso.getTime()) : undefined;
        this.fixado = fixado;
        this.arquivado = arquivado;
    }

    obterEtiqueta(): string {
        return this.etiqueta;
    }

    obterDataAviso(): Date | undefined {
        return this.dataAviso ? new Date(this.dataAviso.getTime()) : undefined;
    }

    alternarFixacao(): void {
        this.fixado = !this.fixado;
    }

    arquivar(): void {
        this.arquivado = true;
    }

    private validarEtiqueta(valor: string): string {
        const semEspacos = valor.trim();
        if (semEspacos.length === 0) {
            throw new ErroDominio("A etiqueta não pode estar vazia.");
        }
        return semEspacos;
    }

    obterCategoria(): string {
        return "Lembrete";
    }

    estaPendente(agora: Date = new Date()): boolean {
        if (this.arquivado || this.dataAviso === undefined) {
            return false;
        }
        return this.dataAviso.getTime() > agora.getTime();
    }

    obterExibicaoFormatada(): string {
        const marca = this.fixado ? " (fixado)" : "";
        const aviso = this.dataAviso
            ? ` - aviso em ${this.dataAviso.toLocaleDateString("pt-BR")}`
            : "";
        return `[${this.etiqueta}] ${this.obterTitulo()}${marca}${aviso}`;
    }

    paraDTO(): ItemDTO {
        const dto: LembreteDTO = {
            tipo: "LEMBRETE",
            id: this.consultarIdentificador(),
            titulo: this.obterTitulo(),
            descricao: this.obterDescricao(),
            workspaceId: this.obterWorkspaceId(),
            dataCriacao: this.obterDataCriacao().toISOString(),
            fixado: this.fixado,
            etiqueta: this.etiqueta,
            arquivado: this.arquivado,
        };
        if (this.dataAviso !== undefined) {
            dto.dataAviso = this.dataAviso.toISOString();
        }
        return dto;
    }

    override estaFixado(): boolean {
        return this.fixado;
    }
}