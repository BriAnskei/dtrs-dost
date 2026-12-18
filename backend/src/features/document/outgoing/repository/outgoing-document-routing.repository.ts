import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { EntityManager, Repository, SelectQueryBuilder } from "typeorm";
import { decodeCursor, encodeCursor } from "../../../../common/pagination/cursor";
import { PaginatedResponse } from "../../../../common/pagination/paginated-response";
import { escapeLike } from "../../../../util/escapeLike";
import { FindDivisionOutgoingDocumentsQueryDto } from "../dto/query/find-division-outgoing-documents-query.dto";
import { OutgoingDocumentStatus } from "../entities/outgoing-document-entity";
import { OutgoingDocumentRoutingEntity } from "../entities/outgoing-document-routing.entity";
import { DivisionOutgoingDocumentSortOrder } from "../enums/division-outgoing-document-sort-order.enum";

interface DivisionOutgoingDocumentCursor {
  id: string;
  divisionId: string;
  sort: DivisionOutgoingDocumentSortOrder;
  routedAt: string;
}

type RoutingQueryBuilder = SelectQueryBuilder<OutgoingDocumentRoutingEntity>;
@Injectable()
export class OutgoingDocumentRoutingRepository {
  private static readonly APP_TIME_ZONE = "Asia/Manila";
  constructor(
    @InjectRepository(OutgoingDocumentRoutingEntity)
    private readonly repository: Repository<OutgoingDocumentRoutingEntity>,
  ) {}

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

  async findAllByDivision(
    divisionId: string,
    filters: FindDivisionOutgoingDocumentsQueryDto,
  ): Promise<PaginatedResponse<OutgoingDocumentRoutingEntity>> {
    const {
      limit,
      search,
      status,
      startDate,
      endDate,
      sort = DivisionOutgoingDocumentSortOrder.NewestRouted,
      cursor,
    } = filters;

    this.validateDateRange(startDate, endDate);

    const queryBuilder = this.repository
      .createQueryBuilder("routing")
      .innerJoinAndSelect("routing.outgoing_document", "outgoing")
      .innerJoinAndSelect("outgoing.document_file", "documentFile")
      .select([
        "routing.id",
        "routing.routed_at",

        "outgoing.id",
        "outgoing.subject",
        "outgoing.status",

        "documentFile.id",
        "documentFile.code",
      ])
      .where("routing.division_id = :divisionId", { divisionId })
      .andWhere("outgoing.archived_at IS NULL");

    this.applySearch(queryBuilder, search);
    this.applyStatusFilter(queryBuilder, status);
    this.applyRoutedDateFilter(queryBuilder, startDate, endDate);

    if (cursor) {
      this.applyCursor(queryBuilder, cursor, sort, divisionId);
    }

    this.applySorting(queryBuilder, sort);

    const results = await queryBuilder.take(limit + 1).getMany();

    const hasNextPage = results.length > limit;

    if (hasNextPage) {
      results.pop();
    }

    const lastResult = results.at(-1);

    const nextCursor =
      hasNextPage && lastResult
        ? encodeCursor<DivisionOutgoingDocumentCursor>({
            id: lastResult.id,
            divisionId,
            sort,
            routedAt: lastResult.routed_at.toISOString(),
          })
        : null;

    return {
      data: results,
      nextCursor,
    };
  }

  private applySearch(queryBuilder: RoutingQueryBuilder, search?: string): void {
    const term = search?.trim();

    if (!term) {
      return;
    }

    queryBuilder.andWhere("outgoing.subject ILIKE :search ESCAPE '\\'", {
      search: `%${escapeLike(term)}%`,
    });
  }

  private applyStatusFilter(
    queryBuilder: RoutingQueryBuilder,
    status?: OutgoingDocumentStatus,
  ): void {
    if (!status) {
      return;
    }

    queryBuilder.andWhere("outgoing.status = :status", {
      status,
    });
  }

  private applyRoutedDateFilter(
    queryBuilder: RoutingQueryBuilder,
    startDate?: string,
    endDate?: string,
  ): void {
    const tz = OutgoingDocumentRoutingRepository.APP_TIME_ZONE;

    if (startDate) {
      queryBuilder.andWhere(
        `routing.routed_at >= (
          CAST(:startDate AS date)::timestamp AT TIME ZONE :tz
        )`,
        {
          startDate,
          tz,
        },
      );
    }

    if (endDate) {
      queryBuilder.andWhere(
        `routing.routed_at < (
          (CAST(:endDate AS date) + 1)::timestamp AT TIME ZONE :tz
        )`,
        {
          endDate,
          tz,
        },
      );
    }
  }

  private applySorting(
    queryBuilder: RoutingQueryBuilder,
    sort: DivisionOutgoingDocumentSortOrder,
  ): void {
    switch (sort) {
      case DivisionOutgoingDocumentSortOrder.NewestRouted:
        queryBuilder
          .orderBy("routing.routed_at", "DESC")
          .addOrderBy("routing.id", "DESC");
        break;

      case DivisionOutgoingDocumentSortOrder.OldestRouted:
        queryBuilder.orderBy("routing.routed_at", "ASC").addOrderBy("routing.id", "ASC");
        break;

      default:
        throw new BadRequestException("Invalid sort order.");
    }
  }

  private applyCursor(
    queryBuilder: RoutingQueryBuilder,
    cursor: string,
    sort: DivisionOutgoingDocumentSortOrder,
    divisionId: string,
  ): void {
    const decoded = this.decodeAndValidateCursor(cursor, sort, divisionId);

    const operator = sort === DivisionOutgoingDocumentSortOrder.NewestRouted ? "<" : ">";

    queryBuilder.andWhere(
      `(routing.routed_at, routing.id) ${operator} (
        CAST(:routedAt AS timestamptz),
        CAST(:cursorId AS uuid)
      )`,
      {
        routedAt: decoded.routedAt,
        cursorId: decoded.id,
      },
    );
  }

  private decodeAndValidateCursor(
    cursor: string,
    sort: DivisionOutgoingDocumentSortOrder,
    divisionId: string,
  ): DivisionOutgoingDocumentCursor {
    try {
      const decoded = decodeCursor<DivisionOutgoingDocumentCursor>(cursor);

      if (
        !decoded ||
        typeof decoded !== "object" ||
        decoded.divisionId !== divisionId ||
        decoded.sort !== sort ||
        typeof decoded.id !== "string" ||
        typeof decoded.routedAt !== "string" ||
        !Number.isFinite(Date.parse(decoded.routedAt)) ||
        new Date(decoded.routedAt).toISOString() !== decoded.routedAt
      ) {
        throw new Error("Invalid cursor.");
      }

      return decoded;
    } catch {
      throw new BadRequestException("Invalid pagination cursor.");
    }
  }

  private validateDateRange(startDate?: string, endDate?: string): void {
    if (startDate && endDate && startDate > endDate) {
      throw new BadRequestException("Start date cannot be later than end date.");
    }
  }

  async deleteByIdAndOutgoingDocumentId(
    routingId: string,
    outgoingDocumentId: string,
    manager: EntityManager,
  ): Promise<boolean> {
    const result = await manager.getRepository(OutgoingDocumentRoutingEntity).delete({
      id: routingId,
      outgoing_document_id: outgoingDocumentId,
    });

    return (result.affected ?? 0) > 0;
  }
}
