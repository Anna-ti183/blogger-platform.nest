import { Controller, Body, Get, Post, Delete, HttpCode, HttpStatus, Param, Query, UseGuards } from '@nestjs/common';
import { UserViewDto } from './view-dto/users-view.dto.js';
import { UsersQueryRepository } from '../infrastucture/query/users-query.repository.js';
import { UsersService } from '../application/users-service.js';
import { PaginatedViewDto } from '../../../core/dto/base.paginated.view-dto.js';
import { GetUsersQueryParams } from './input-dto.ts/get-users-query-params.input-dto.js';
import { CreateUserInputDto } from './input-dto.ts/users-input.dto.js';
import { BasicAuthGuard } from '../guards/basic/basic-auth.guard.js';

@Controller('users')
export class UsersController {
  constructor(
    private usersQueryRepository: UsersQueryRepository,
    private usersService: UsersService,
  ) { }


  //GET/users
  @UseGuards(BasicAuthGuard)
  @Get()
  async getAll(
    @Query() query: GetUsersQueryParams,
  ): Promise<PaginatedViewDto<UserViewDto[]>> {
    return this.usersQueryRepository.getAll(query);
  } 


  //POST/users
  @UseGuards(BasicAuthGuard)
  @Post()
  async createUser(@Body() body: CreateUserInputDto): Promise<UserViewDto> {
    const userId = await this.usersService.createUser(body);

    return this.usersQueryRepository.getByIdOrNotFoundFail(userId);
  } 

  //DELETE/users/id
  @UseGuards(BasicAuthGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteUser(@Param('id') id: string): Promise<void> {
    return this.usersService.deleteUser(id);
  }
}

