import { UsersQueryRepository } from "./users-query.repository.js";
import { MeViewDto } from "../../api/view-dto/users-view.dto.js";
import { Injectable } from "@nestjs/common";

@Injectable()
export class AuthQueryRepository {
  constructor (private usersQueryRepository: UsersQueryRepository) {}

    async me(userId: string): Promise<MeViewDto> {
    const user = await this.usersQueryRepository.findOrNotFoundFail(userId);

    return MeViewDto.mapToView(user);
  }
}
