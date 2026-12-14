import type { ItemAcademico } from "./itens/ItemAcademico";
import { AtividadePratica } from "./itens/AtividadePratica";
import { TrabalhoEmGrupo } from "./itens/TrabalhoEmGrupo";
import { Lembrete } from "./itens/Lembrete";
import { Workspace } from "./Workspace";
import { Estudante } from "./Estudante";
import { ErroDominio } from "./erros/ErroDominio";
import type { ItemDTO, EstudanteDTO } from "./tipos/dtos";

export class FabricaItens {
  static criarItem(dto: ItemDTO): ItemAcademico {
    switch (dto.tipo) {
      case "ATIVIDADE_PRATICA": {
        const item = new AtividadePratica(
          dto.id,
          dto.titulo,
          dto.descricao,
          dto.workspaceId,
          new Date(dto.dataLimite),
          dto.origem,
          dto.linkEntrega,
          dto.dataCriacao ? new Date(dto.dataCriacao) : undefined
        );

        dto.checklist.forEach((passo, indice) => {
          item.adicionarPasso(passo.descricao);
          item.marcarPasso(indice, passo.feita);
        });

        if (dto.concluida) {
          item.marcarComoConcluida(
            dto.dataConclusao ? new Date(dto.dataConclusao) : undefined
          );
        }

        return item;
      }

      case "TRABALHO_EM_GRUPO":
        return new TrabalhoEmGrupo(
          dto.id,
          dto.titulo,
          dto.descricao,
          dto.workspaceId,
          new Date(dto.dataLimite),
          dto.papelDoAluno,
          dto.colegasDeEquipe,
          dto.etapas,
          dto.dataCriacao ? new Date(dto.dataCriacao) : undefined,
          dto.concluida,
          dto.dataConclusao ? new Date(dto.dataConclusao) : undefined
        );

      case "LEMBRETE":
        return new Lembrete(
          dto.id,
          dto.titulo,
          dto.descricao,
          dto.workspaceId,
          dto.etiqueta,
          dto.dataAviso ? new Date(dto.dataAviso) : undefined,
          dto.fixado,
          dto.arquivado,
          dto.dataCriacao ? new Date(dto.dataCriacao) : undefined
        );

      default:
        throw new ErroDominio("Tipo de item desconhecido.");
    }
  }

  static criarEstudante(dados: EstudanteDTO): Estudante {
    const estudante = new Estudante(dados.nome);

    for (const wsDTO of dados.workspaces) {
      const workspace = new Workspace(
        wsDTO.codigo,
        wsDTO.nome,
        wsDTO.professor,
        wsDTO.salaOuLink,
        wsDTO.horario
      );

      for (const itemDTO of wsDTO.itens) {
        workspace.adicionarItem(FabricaItens.criarItem(itemDTO));
      }

      estudante.adicionarWorkspace(workspace);
    }

    return estudante;
  }
}