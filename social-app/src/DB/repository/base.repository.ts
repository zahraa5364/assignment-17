import {
  QueryOptions,
  QueryFilter,
  HydratedDocument,
  Model,
  Types,
  UpdateQuery,
} from "mongoose";

export abstract class BaseRepository<TDocument> {
  constructor(protected readonly model: Model<TDocument>) {}

  async create(data: Partial<TDocument>): Promise<HydratedDocument<TDocument>> {
    return this.model.create(data);
  }

  async findById(
    id: Types.ObjectId | string
  ): Promise<HydratedDocument<TDocument> | null> {
    return this.model.findById(id).exec();
  }

  async findOne({
    filter,
    projection,
  }: {
    filter: QueryFilter<TDocument>;
    projection?: Record<string, any>;
  }): Promise<HydratedDocument<TDocument> | null> {
    return this.model.findOne(filter, projection).exec();
  }

  async find({
    filter,
    options,
  }: {
    filter: QueryFilter<TDocument>;
    options?: QueryOptions<TDocument>;
  }): Promise<HydratedDocument<TDocument>[]> {
    return this.model
      .find(filter)
      .skip(options?.skip || 0)
      .limit(options?.limit || 0)
      .select(options?.select)
      .populate(options?.populate as any)
      .exec();
  }

  async findOneAndUpdate({
    filter,
    update,
    options,
  }: {
    filter: QueryFilter<TDocument>;
    update: UpdateQuery<TDocument>;
    options?: QueryOptions<TDocument>;
  }): Promise<HydratedDocument<TDocument> | null> {
    return this.model
      .findOneAndUpdate(filter, update, { ...options, new: true })
      .exec();
  }

  async deleteOne(filter: QueryFilter<TDocument>): Promise<boolean> {
    const result = await this.model.deleteOne(filter).exec();
    return result.deletedCount > 0;
  }

  async count(filter: QueryFilter<TDocument>): Promise<number> {
    return this.model.countDocuments(filter).exec();
  }
}
