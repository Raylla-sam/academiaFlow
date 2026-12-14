import { ErroDominio } from "../erros/ErroDominio";
import { EtapaTrabalho } from "../tipos/EtapaTrabalho";
import { ItemDTO, TrabalhoEmGrupoDTO } from "../tipos/dtos";
import { AtividadeComPrazo } from "./AtividadeComPrazo";

export class TrabalhoEmGrupo extends AtividadeComPrazo {
    private colegasDeEquipe: string[];
    private papelDoAluno: string;
    private etapas: EtapaTrabalho[];

    constructor(
        id: string,
        titulo: string,
        descricao: string,
        workspaceId: string,
        dataLimite: Date,
        papelDoAluno: string,
        colegasDeEquipe: string[] = [],
        etapas: EtapaTrabalho[] = [],
        dataCriacao?: Date,
        concluida: boolean = false,
        dataConclusao?: Date
    ) {
        super(id, titulo, descricao, workspaceId, dataLimite, dataCriacao);
        if (concluida) {
            this.concluida = true;
            if (dataConclusao !== undefined) {
                this.dataConclusao = new Date(dataConclusao.getTime());
            }
        }
        this.papelDoAluno = this.validarTexto(papelDoAluno, "O papel do aluno não pode estar vazio.");
        this.colegasDeEquipe = colegasDeEquipe.map(nome =>
            this.validarTexto(nome, "O nome do colega não pode estar vazio.")
        );
        this.etapas = etapas.map(e => this.criarEtapa(e.titulo, e.responsavel, e.entregue));

        if (this.estaConcluido() && !this.todasEtapasEntregues()) {
            throw new ErroDominio("Um trabalho concluído precisa ter todas as etapas entregues.");
        }
    }

    adicionarColega(nome: string): void {
        this.colegasDeEquipe.push(this.validarTexto(nome, "O nome do colega não pode estar vazio."));
    }

    listarColegas(): readonly string[] {
        return [...this.colegasDeEquipe];
    }

    obterPapelDoAluno(): string {
        return this.papelDoAluno;
    }

    adicionarEtapa(titulo: string, responsavel: string): void {
        this.etapas.push(this.criarEtapa(titulo, responsavel, false));
    }

    marcarEtapaComoEntregue(indice: number): void {
        const etapa = this.etapas[indice];
        if (etapa === undefined) {
            throw new ErroDominio("A etapa informada não existe.");
        }
        this.etapas[indice] = { titulo: etapa.titulo, responsavel: etapa.responsavel, entregue: true };
    }

    listarEtapas(): readonly EtapaTrabalho[] {
        return [...this.etapas];
    }

    calcularProgresso(): number {
        if (this.etapas.length === 0) {
            return 0;
        }
        const entregues = this.etapas.filter(e => e.entregue).length;
        return (entregues / this.etapas.length) * 100;
    }

    override marcarComoConcluida(agora: Date = new Date()): void {
        if (!this.todasEtapasEntregues()) {
            throw new ErroDominio("O trabalho só pode ser concluído quando todas as etapas estiverem entregues.");
        }
        super.marcarComoConcluida(agora);
    }

    override estaPendente(_agora?: Date): boolean {
        return !this.estaConcluido();
    }

    private todasEtapasEntregues(): boolean {
    return this.etapas.every(e => e.entregue);
}

    private criarEtapa(titulo: string, responsavel: string, entregue: boolean): EtapaTrabalho {
        return {
            titulo: this.validarTexto(titulo, "O título da etapa não pode estar vazio."),
            responsavel: this.validarTexto(responsavel, "O responsável da etapa não pode estar vazio."),
            entregue: entregue,
        };
    }

    private validarTexto(valor: string, mensagem: string): string {
        const semEspacos = valor.trim();
        if (semEspacos.length === 0) {
            throw new ErroDominio(mensagem);
        }
        return semEspacos;
    }

    obterCategoria(): string {
        return "Trabalho em Grupo";
    }

    obterExibicaoFormatada(): string {
        let texto = `[${this.obterCategoria()}] ${this.obterTitulo()}`;
        texto = texto + " - prazo " + this.obterPrazo().toLocaleDateString("pt-BR");
        texto = texto + " - progresso " + Math.round(this.calcularProgresso()) + "%";
        if (this.estaConcluido()) {
            texto = texto + " (concluído)";
        }
        return texto;
    }

    paraDTO(): ItemDTO {
        const dto: TrabalhoEmGrupoDTO = {
            tipo: "TRABALHO_EM_GRUPO",
            id: this.consultarIdentificador(),
            titulo: this.obterTitulo(),
            descricao: this.obterDescricao(),
            workspaceId: this.obterWorkspaceId(),
            dataCriacao: this.obterDataCriacao().toISOString(),
            dataLimite: this.obterPrazo().toISOString(),
            concluida: this.estaConcluido(),
            colegasDeEquipe: [...this.colegasDeEquipe],
            papelDoAluno: this.papelDoAluno,
            etapas: this.etapas.map(e => ({ titulo: e.titulo, responsavel: e.responsavel, entregue: e.entregue })),
        };
        const dataConclusao = this.obterDataConclusao();
        if (dataConclusao !== undefined) {
            dto.dataConclusao = dataConclusao.toISOString();
        }
        return dto;
    }
}