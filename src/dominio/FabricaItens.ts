import { ItemAcademico } from "./itens/ItemAcademico";
import { AtividadePratica } from "./itens/AtividadePratica";
import { ErroDominio } from "./erros/ErroDominio";
import type { ItemDTO } from "./tipos/dtos";

export class FabricaItens {
  static criar(dto: ItemDTO): ItemAcademico {
    switch (dto.tipo) {
      case "ATIVIDADE_PRATICA": {
        // 1. criar o objeto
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

        // 2. recolocar os passos do checklist
        for (const passo of dto.checklist) {
          item.adicionarPasso(passo.descricao);
        }

        // 3. se estava concluída, restaurar o estado
        if (dto.concluida) {
          item.marcarComoConcluida(
            dto.dataConclusao ? new Date(dto.dataConclusao) : undefined
          );
        }

        return item;
      }

      // TODO: case "TRABALHO_EM_GRUPO"
      // TODO: case "LEMBRETE"

      default:
        throw new ErroDominio("Tipo de item desconhecido.");
    }
  }
}