import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { EntityManager, Repository } from "typeorm";
import { OutgoingDocumentRoutingEntity } from "../entities/outgoing-document-routing.entity";

@Injectable()
export class OutgoingDocumentRoutingRepository {
  constructor(
    @InjectRepository(OutgoingDocumentRoutingEntity)
    private readonly repository: Repository<OutgoingDocumentRoutingEntity>,
  ) {}

  async findByDocumentAndDivision(
    outgoingDocumentId: string,
    divisionId: string,
    manager: EntityManager,
  ): Promise<OutgoingDocumentRoutingEntity | null> {
    return manager.getRepository(OutgoingDocumentRoutingEntity).findOne({
      where: {
        outgoing_document_id: outgoingDocumentId,
        division_id: divisionId,
      },
    });
  }

  async create(
    outgoingDocumentId: string,
    divisionId: string,
    manager: EntityManager,
  ): Promise<OutgoingDocumentRoutingEntity> {
    const repository = manager.getRepository(OutgoingDocumentRoutingEntity);

    const routing = repository.create({
      outgoing_document_id: outgoingDocumentId,
      division_id: divisionId,
    });

    return repository.save(routing);
  }

  async findAllByOutgoingDocumentId(
    outgoingDocumentId: string,
  ): Promise<OutgoingDocumentRoutingEntity[]> {
    return this.repository.find({
      where: {
        outgoing_document_id: outgoingDocumentId,
      },
      relations: {
        division: true,
      },
      order: {
        routed_at: "ASC",
      },
    });
  }
}
