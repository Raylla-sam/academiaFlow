import { Workspace } from "./Workspace";
import { ErroDominio } from "./erros/ErroDominio";
import type { ItemAcademico } from "./itens/ItemAcademico";
import type { EstudanteDTO } from "./tipos/dtos";

export class Estudante {
    private nome: string;
    private workspaces: Workspace[];

    constructor(nome: string) {
        this.nome = nome;
        this.workspaces = [];
    }

    obterNome(): string {
        return this.nome;
    }

    adicionarWorkspace(workspace: Workspace): void {
        const jaExiste = this.workspaces.some(
            (item) => item.obterCodigo() === workspace.obterCodigo()
        );

        if (jaExiste) {
            throw new ErroDominio("Este workspace já está cadastrado.");
        }

        this.workspaces.push(workspace);
    }

    removerWorkspace(codigo: string): boolean {
        const indice = this.workspaces.findIndex(
            (item) => item.obterCodigo() === codigo
        );

        if (indice === -1) {
            return false;
        }

        this.workspaces.splice(indice, 1);
        return true;
    }

    buscarWorkspace(codigo: string): Workspace | undefined {
        return this.workspaces.find((item) => item.obterCodigo() === codigo);
    }

    listarWorkspaces(): readonly Workspace[] {
        return [...this.workspaces];
    }

    listarTodosOsItens(): ItemAcademico[] {
        const todos: ItemAcademico[] = [];
        for (const workspace of this.workspaces) {
            todos.push(...workspace.listarItens());
        }
        return todos;
    }

    paraDTO(): EstudanteDTO {
        return {
            nome: this.nome,
            workspaces: this.workspaces.map((workspace) => workspace.paraDTO())
        };
    }
}
