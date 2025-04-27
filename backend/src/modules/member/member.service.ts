import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { plainToInstance } from 'class-transformer';
import * as _ from 'lodash';
import { Repository } from 'typeorm';
import { Transactional } from 'typeorm-transactional';

import { PageDto } from '../../../common/dto/page.dto';
import { PageMetaDto } from '../../../common/dto/page-meta.dto';
import { PageOptionsDto } from '../../../common/dto/page-options.dto';
import { RoleEnum } from '../user/enums/role.enum';
import { UserNotFoundException } from '../user/exceptions/user-not-found-exception';
import { User } from '../user/user.entity';
import { UserService } from '../user/user.service';
import { AddMemberDto } from './dto/add-member.dto';
import { MemberDto } from './dto/member.dto';
import { MemberPageOptionDto } from './dto/member-page-option.dto';
import { UpdateMemberDto } from './dto/update-member.dto';
import { InvalidMemberException } from './exceptions/invalid-member-exception';
import { MemberNotFoundException } from './exceptions/member-not-found-exception';
import { Member } from './member.entity';

@Injectable()
export class MemberService {
  constructor(
    @InjectRepository(Member) private repo: Repository<Member>,
    private userService: UserService,
  ) {}

  @Transactional()
  async add(selfUser: User, addMemberDto: AddMemberDto): Promise<void> {
    const user: User = await this.userService.findOne({
      id: addMemberDto.userId,
    });

    if (!user) {
      throw new UserNotFoundException();
    }

    const member: Member = plainToInstance(Member, {
      role: addMemberDto.role,
    });

    member.user = user;

    await this.repo.save(member);
  }

  @Transactional()
  async remove(user: User, id: string): Promise<void> {
    const member: Member = await this.repo.findOneBy({
      id,
    });

    if (!member) {
      throw new MemberNotFoundException();
    }

    if (user.role !== RoleEnum.SUPER_ADMIN) {
      const memberEntity = _.find(
        user.members,
        (mem) => mem.workspaceReferenceId === member.workspaceReferenceId,
      );

      if (!memberEntity) {
        throw new InvalidMemberException();
      }
    }

    await this.repo.remove(member);
  }

  async getOne(user: User, id: string): Promise<MemberDto> {
    const member: Member = await this.repo.findOneBy({ id });

    if (!member) {
      throw new MemberNotFoundException();
    }

    if (user.role !== RoleEnum.SUPER_ADMIN) {
      const workspacesIds = _.map(
        user.members,
        (map) => map.workspaceReferenceId,
      );

      if (!_.includes(workspacesIds, member.workspaceReferenceId)) {
        throw new InvalidMemberException();
      }
    }

    member.user = await this.userService.findOne({
      id: member.userReferenceId,
    });

    return member.toDto();
  }

  async getAll(
    user: User,
    memberPageOptionDto: MemberPageOptionDto,
  ): Promise<PageDto<MemberDto>> {
    const queryBuilder = this.repo.createQueryBuilder('member');

    const pageOptionsDto: PageOptionsDto = memberPageOptionDto;

    queryBuilder
      .orderBy('member.created_at', memberPageOptionDto.order)
      .skip(memberPageOptionDto.skip)
      .take(memberPageOptionDto.take);

    if (memberPageOptionDto.q) {
      queryBuilder.searchByString(memberPageOptionDto.q, ['role', 'status']);
    }

    const entities: Member[] = await queryBuilder.getMany();

    const itemCount: number = await queryBuilder.getCount();

    const pageMetaDto: PageMetaDto = new PageMetaDto({
      itemCount,
      pageOptionsDto,
    });

    if (_.isEmpty(entities)) {
      return new PageDto([], pageMetaDto);
    }

    const memberDtos: MemberDto[] = [];

    const userIds = entities.map((e) => e.userReferenceId);

    const users = await this.userService.getByIds(userIds);

    for (const entity of entities) {
      entity.user = users.find(({ id }) => id === entity.userReferenceId);
      const memberDto: MemberDto = entity.toDto();
      memberDtos.push(memberDto);
    }

    return new PageDto(memberDtos, pageMetaDto);
  }

  @Transactional()
  async update(
    selfUser: User,
    updateMemberDto: UpdateMemberDto,
  ): Promise<void> {
    const isMember = await this.repo.existsBy({
      id: updateMemberDto.id,
    });

    if (!isMember) {
      throw new MemberNotFoundException();
    }

    const updateMember = plainToInstance(Member, {
      ...updateMemberDto,
    });

    await this.repo.save(updateMember);
  }

  async getByWorkspaceIds(ids: string[]): Promise<Member[]> {
    return this.repo
      .createQueryBuilder('member')
      .leftJoinAndSelect('member.user', 'user')
      .where('member.workspace_reference_id IN (:...ids)', {
        ids,
      })
      .getMany();
  }
}
