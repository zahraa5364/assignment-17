import userModel, { IUser } from "../models/user.model";
import { BaseRepository } from "./base.repository";

class UserRepository extends BaseRepository<IUser> {
  constructor() {
    super(userModel);
  }

  async findByEmail(email: string) {
    return this.findOne({ filter: { email } });
  }
}

export default UserRepository;
