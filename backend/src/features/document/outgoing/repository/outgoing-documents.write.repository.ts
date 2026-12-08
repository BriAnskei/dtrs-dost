import { Injectable } from "@nestjs/common";
import { EntityManager } from "typeorm";
import { OutgoingDocumentEntity } from "../entities/outgoing-document-entity";

@Injectable()
export class OutgoingDocumentWriteRepository {
  async create(
    data: Partial<OutgoingDocumentEntity>,
    manager: EntityManager,
  ): Promise<OutgoingDocumentEntity> {
    const repository = manager.getRepository(OutgoingDocumentEntity);

    return repository.save(repository.create(data));
  }
}
