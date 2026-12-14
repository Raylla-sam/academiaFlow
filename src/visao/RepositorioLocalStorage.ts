import type { RepositorioEstudante } from "../dominio/contratos/RepositorioEstudante";
import type { Estudante } from "../dominio/Estudante";
import type { EstudanteDTO } from "../dominio/tipos/dtos";
import { FabricaItens } from "../dominio/FabricaItens";

export class RepositorioLocalStorage implements RepositorioEstudante {
    private readonly chave: string;

    constructor(chave: string = "academiaflow:estudante" ) { // valor padrão da chave academiaflow:estudante
        this.chave = chave;
    }

    salvar(estudante: Estudante): void {
        const dados: EstudanteDTO = estudante.paraDTO();
        const texto: string = JSON.stringify(dados);

        localStorage.setItem(this.chave, texto);
    }

    carregar(): Estudante | null {
        const texto: string | null = localStorage.getItem(this.chave);

        if (texto === null) {
            return null;
        }

        try {
            const dados: unknown = JSON.parse(texto); // unknown no lugar de any

            if (!this.pareceEstudanteDTO(dados)) { // confere se o formato é o esperado
                return null;
            }

            return FabricaItens.criarEstudante(dados); // reconstrução do obj
        } catch (erro) {
            console.error("Não foi possível carregar os dados salvos:", erro); // textos corrompidos ou regra violada
            return null;
        }
    }

    private pareceEstudanteDTO(valor: unknown): valor is EstudanteDTO { // type guard, verifica se o valor é do tipo EstudanteDTO
        if (typeof valor !== "object" || valor === null) {
            return false;
        }

        const obj = valor as Record<string, unknown>; // trata o valor como um obj do tipo chave-valor que não sei o valor
        return typeof obj["nome"] === "string" && Array.isArray(obj["workspaces"]);
    }
}