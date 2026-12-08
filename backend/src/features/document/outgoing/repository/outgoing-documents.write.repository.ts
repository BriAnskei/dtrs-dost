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

  async acquireLock(manager: EntityManager, subject: string, to: string) {
    await manager.query(`SELECT pg_advisory_xact_lock(hashtextextended($1, 0))`, [
      `outgoing-document:${JSON.stringify([subject, to])}`,
    ]);
  }
}
