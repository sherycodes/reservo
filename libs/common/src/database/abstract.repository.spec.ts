import { Logger, NotFoundException } from '@nestjs/common';
import { AbstractRepository } from './abstract.repository.js';
import { AbstractDocument } from './abstract.schema.js';
import { Model, Types } from 'mongoose';
import type { Mock } from 'vitest';

const warnMock = vi.fn();

class TestDocument extends AbstractDocument {
  name: string;
}

class TestRepository extends AbstractRepository<TestDocument> {
  protected readonly logger = { warn: warnMock } as unknown as Logger;
}

type ModelMock = Mock & {
  findOne: Mock;
  findAndCount: Mock;
  findOneAndUpdate: Mock;
  findOneAndDelete: Mock;
};

describe('AbstractRepository', () => {
  let model: ModelMock;
  let repository: TestRepository;

  beforeEach(() => {
    vi.clearAllMocks();
    model = Object.assign(vi.fn(), {
      findOne: vi.fn(),
      findAndCount: vi.fn(),
      findOneAndUpdate: vi.fn(),
      findOneAndDelete: vi.fn(),
    });
    repository = new TestRepository(model as unknown as Model<TestDocument>);
  });

  describe('findOne', () => {
    it('returns a document when found', async () => {
      const mongoObjectId = new Types.ObjectId();
      const expectedDocument = { _id: mongoObjectId, name: 'Test Document' };
      const fakeLean = vi.fn().mockResolvedValue(expectedDocument);
      model.findOne.mockReturnValue({ lean: fakeLean });

      const result = await repository.findOne({ _id: mongoObjectId });

      expect(result).toEqual(expectedDocument);
      expect(model.findOne).toHaveBeenCalledWith({ _id: mongoObjectId });
    });

    it('throws NotFoundException when not found', async () => {
      const mongoObjectId = new Types.ObjectId();
      const fakeLean = vi.fn().mockResolvedValue(null);
      model.findOne.mockReturnValue({ lean: fakeLean });

      await expect(repository.findOne({ _id: mongoObjectId })).rejects.toThrow(
        NotFoundException,
      );
      expect(warnMock).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('returns paginated documents', async () => {
      const documents = [
        { _id: new Types.ObjectId(), name: 'Test Document 3' },
        { _id: new Types.ObjectId(), name: 'Test Document 4' },
      ];
      model.findAndCount.mockResolvedValue([documents, 4]);

      const result = await repository.findAll({}, { page: 2, limit: 2 });

      expect(result).toEqual({ data: documents, total: 4 });
      expect(model.findAndCount).toHaveBeenCalledWith(
        {},
        null,
        expect.objectContaining({ skip: 2, limit: 2 }),
      );
    });
  });

  describe('findOneAndUpdate', () => {
    it('finds, updates and returns the updated document', async () => {
      const objectId = new Types.ObjectId();
      const update = { name: 'Updated document' };
      const updatedDocument = { _id: objectId, ...update };
      const lean = vi.fn().mockResolvedValue(updatedDocument);
      model.findOneAndUpdate.mockReturnValue({ lean });

      const result = await repository.findOneAndUpdate(
        { _id: objectId },
        update,
      );

      expect(result).toEqual(updatedDocument);
      expect(model.findOneAndUpdate).toHaveBeenCalledWith(
        { _id: objectId },
        update,
        { returnDocument: 'after' },
      );
    });

    it('throws NotFoundException when document not found', async () => {
      const mongoObjectId = new Types.ObjectId();
      const update = { name: 'Updated Document' };
      const fakeLean = vi.fn().mockResolvedValue(null);
      model.findOneAndUpdate.mockReturnValue({ lean: fakeLean });

      await expect(
        repository.findOneAndUpdate({ _id: mongoObjectId }, update),
      ).rejects.toThrow(NotFoundException);
      expect(warnMock).toHaveBeenCalled();
    });
  });

  describe('findOneAndDelete', () => {
    it('finds and deletes a document', async () => {
      const objectId = new Types.ObjectId();
      const document = { _id: objectId, name: 'Deleted Document' };
      const lean = vi.fn().mockResolvedValue(document);
      model.findOneAndDelete.mockReturnValue({ lean });

      const result = await repository.findOneAndDelete({ _id: objectId });

      expect(result).toEqual(document);
      expect(model.findOneAndDelete).toHaveBeenCalledWith({ _id: objectId });
    });

    it('throws NotFoundException when document not found', async () => {
      const mongoObjectId = new Types.ObjectId();
      const fakeLean = vi.fn().mockResolvedValue(null);
      model.findOneAndDelete.mockReturnValue({ lean: fakeLean });

      await expect(
        repository.findOneAndDelete({ _id: mongoObjectId }),
      ).rejects.toThrow(NotFoundException);
      expect(warnMock).toHaveBeenCalled();
    });
  });

  describe('create', () => {
    it('saves the document with a generated _id and returns a plain object', async () => {
      const input = { name: 'New Document' };
      const plainDocument = { _id: new Types.ObjectId(), ...input };
      const toJSON = vi.fn().mockReturnValue(plainDocument);
      const save = vi.fn().mockResolvedValue({ toJSON });
      model.mockImplementation(function () {
        return { save };
      });

      const result = await repository.create(input);

      expect(result).toEqual(plainDocument);
      expect(model).toHaveBeenCalledWith(
        expect.objectContaining({
          ...input,
          _id: expect.any(Types.ObjectId),
        }),
      );
      expect(save).toHaveBeenCalled();
    });
  });
});
