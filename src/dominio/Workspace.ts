import { ItemAcademico } from "./itens/ItemAcademico";
import { FiltroItem} from "./contratos/FiltroItem"
import { CriterioOrdenacao} from "./contratos/CriterioOrdenacao"
import { WorkspaceDTO} from "./tipos/dtos"
import { ErroDominio } from "./erros/ErroDominio";


export class Workspace {

    private readonly codigo:string;
    private nome: string;
    private professor: string;
    private salaOuLink?: string;
    private horario?: string;
    private itens: ItemAcademico[] = [];

    constructor(codigo: string, nome: string, professor: string, salaOuLink?: string, horario?: string){
        this.codigo = Workspace.validarTexto(codigo, "código da disciplina");
        this.nome = Workspace.validarTexto(nome, "nome da disciplina");
        this.professor = Workspace.validarTexto(professor, "nome do professor");
        this.salaOuLink = salaOuLink;
        this.horario = horario;
    }


    //validaçãp

    private static validarTexto(valor: string, campo: string): string {
    const limpo = valor.trim();
    if (limpo === "") {
        throw new ErroDominio(`O ${campo} é obrigatório.`);
    }
        return limpo;
    }

    // ===================gettes====================

    obterCodigo():string{
        return this.codigo;
    }

    obterNome():string{
        return this.nome;
    }

    obterProfessor():string{
        return this.professor;
    }

    obterSalaOuLink():string | undefined{
        if (this.salaOuLink){
            return this.salaOuLink
        }
        return undefined;
    }

    obterHorario():string | undefined{
        if (this.horario){
            return this.horario
        }
        return undefined;
    }

    //==================================================

    adicionarItem(item:ItemAcademico): void{  // talvez adicionar uma verificação
        if (item.obterWorkspaceId() !== this.codigo) {
            throw new ErroDominio("O item pertence a outro workspace.");
        }
        
        if (this.buscarPorId(item.obterId()) !== undefined) {
            throw new ErroDominio("Já existe um item com esse id neste workspace.");
        }
        this.itens.push(item);
    }

    buscarPorId(id: string): ItemAcademico | undefined {
        return this.itens.find((item) => item.obterId() === id);
    }

    // =====================================================

    removerItem(id: string): boolean {
        const i = this.itens.findIndex((item) => item.obterId() === id);
        if (i === -1) {
            return false;          
        }

        this.itens.splice(i, 1);
        return true;
}

    listarItens():ItemAcademico[]{
        const copia = [...this.itens];
        return copia.sort((a, b) => a.obterDataCriacao().getTime() - b.obterDataCriacao().getTime());
    }

    listar(): readonly ItemAcademico[]{
        return this.itens;
    }



    listarPendentes(agora?: Date): ItemAcademico[]{
        return this.atividades().filter((item) => item.estaPendente(agora));
    }

    listarConcluidos(): ItemAcademico[]{
        return this.atividades().filter((item) => item.estaConcluido());
    }

    listarAtrasados(agora?: Date): ItemAcademico[] {
        return this.itens.filter((item) => item.estaAtrasado(agora));
    }


    private atividades(): ItemAcademico[] {
        return this.itens.filter((item) => item.contaComoAtividade());
    }

    totalAtividades(): number {
        return this.atividades().length;
    }

    totalConclusao(): number {
        return this.atividades().filter((item) => item.estaConcluido()).length;
    }

    taxaConclusao(): number {
        const total = this.totalAtividades();
        if (total === 0) {
            return 0;
        }
        return (this.totalConclusao() / total) * 100;
    }

    buscarPorTexto(palavra: string): ItemAcademico[] {
    return this.itens.filter((item) => item.contemTexto(palavra));
    }


    filtrar(filtro: FiltroItem): ItemAcademico[]{
        return this.itens.filter((item) => filtro.aceita(item));
    }

    ordenar(criterio: CriterioOrdenacao): ItemAcademico[] {
        const copia: ItemAcademico[] = [];
        for (const item of this.itens) {
            copia.push(item);
        }
        return copia.sort((a, b) => criterio.comparar(a, b));
    }

    paraDTO(): WorkspaceDTO {
    return {
        codigo: this.obterCodigo(),
        nome: this.obterNome(),
        professor: this.obterProfessor(),
        salaOuLink: this.obterSalaOuLink(),
        horario: this.obterHorario(),
        itens: this.itens.map((item) => item.paraDTO())
    };
    }


}