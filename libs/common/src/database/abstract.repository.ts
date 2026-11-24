import { Model, Types, QueryFilter } from 'mongoose';
import { AbstractDocument } from './abstract.schema.js';
import { Logger, NotFoundException } from '@nestjs/common';
import { PaginationQueryDto } from '../dto/pagination-query.dto.js';

export abstract class AbstractRepository<TDocument extends AbstractDocument> {
  protected abstract readonly logger: Logger;
  constructor(protected readonly model: Model<TDocument>) {}

  async create(document: Omit<TDocument, '_id'>): Promise<TDocument> {
    const newDocument = new this.model({
      ...document,
      _id: new Types.ObjectId(),
    });

    const savedDocument = await newDocument.save();

    return savedDocument.toJSON() as TDocument;
  }

  async findOne(filter: QueryFilter<TDocument>): Promise<TDocument> {
    const document = await this.model.findOne(filter).lean<TDocument>();
    if (!document) {
      this.logger.warn(
        `Document not found with filter query: ${JSON.stringify(filter)}`,
      );
      throw new NotFoundException('Document was not found');
    }
    return document;
  }

  async findAll(
    filter: QueryFilter<TDocument>,
    paginationQueryDto: PaginationQueryDto,
  ): Promise<{ data: TDocument[]; total: number }> {
    const { page, limit } = paginationQueryDto;
    const options = {
      sort: { _id: -1 },
      skip: (page - 1) * limit,
      limit,
      lean: true,
    };
    const [documents, total] = await this.model.findAndCount(
      filter,
      null,
      options,
    );

    return { data: documents, total };
  }

  async findOneAndUpdate(
    filter: QueryFilter<TDocument>,
    update: Partial<TDocument>,
  ): Promise<TDocument> {
    const updatedDocument = await this.model
      .findOneAndUpdate(filter, update, { returnDocument: 'after' })
      .lean<TDocument>();

    if (!updatedDocument) {
      this.logger.warn(
        'Document not found with filter query: ' + JSON.stringify(filter),
      );
      throw new NotFoundException('Document was not found');
    }

    return updatedDocument;
  }

  async findOneAndDelete(filter: QueryFilter<TDocument>): Promise<TDocument> {
    const deletedDocument = await this.model
      .findOneAndDelete(filter)
      .lean<TDocument>();
    if (!deletedDocument) {
      this.logger.warn(
        'Document not found with filter query: ' + JSON.stringify(filter),
      );
      throw new NotFoundException('Document was not found');
    }
    return deletedDocument;
  }
}
