import { ItemAcademico } from "./itens/ItemAcademico";
import { AtividadePratica } from "./itens/AtividadePratica";
import { ErroDominio } from "./erros/ErroDominio";
import type { ItemDTO } from "./tipos/dtos";

export class FabricaItens {
  static criar(dto: ItemDTO): ItemAcademico {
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
        // FALTA: depende da classe TrabalhoEmGrupo
        throw new ErroDominio("TrabalhoEmGrupo ainda não implementado.");

      case "LEMBRETE":
        // FALTA: depende da classe Lembrete
        throw new ErroDominio("Lembrete ainda não implementado.");

      default:
        throw new ErroDominio("Tipo de item desconhecido.");
    }
  }
}