import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { plainToInstance } from 'class-transformer';
import * as _ from 'lodash';
import { Repository } from 'typeorm';
import { Transactional } from 'typeorm-transactional';
import { v4 as uuidv4 } from 'uuid';

import { PageDto } from '../../../common/dto/page.dto';
import { PageMetaDto } from '../../../common/dto/page-meta.dto';
import { PageOptionsDto } from '../../../common/dto/page-options.dto';
import { GeneratorProvider } from '../../../common/providers/generator.provider';
import { MailPayloadDto } from '../mail/dto/mail.payload.dto';
import { MailTemplateEnum } from '../mail/enums/mail-template.enum';
import { MailService } from '../mail/mail.service';
import { CreateUserPayloadDto } from './dto/create-user-payload.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserDto } from './dto/user.dto';
import { UserEmailDto } from './dto/user-email.dto';
import { UserInviteDto } from './dto/user-invite.dto';
import { UserPageOptionDto } from './dto/user-page-option.dto';
import { UserNotFoundException } from './exceptions/user-not-found-exception';
import { User } from './user.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User) private repo: Repository<User>,
    private mailService: MailService,
  ) {}

  async getHash(password: string): Promise<string> {
    const salt = await bcrypt.genSalt();

    return bcrypt.hash(password, salt);
  }

  @Transactional()
  async create({
    email,
    password,
    lastName,
    firstName,
    avatarUrl,
    isVerified,
  }: CreateUserPayloadDto): Promise<User> {
    const passwordHash = await this.getHash(password);

    const user: User = this.repo.create({
      email,
      passwordHash,
      firstName,
      lastName,
      avatarUrl,
      isVerified: isVerified || false,
    });

    return this.repo.save(user);
  }

  async findOne(args: { id?: string; email?: string }): Promise<User | null> {
    return this.repo.findOneBy({ ...args });
  }

  @Transactional()
  async update(id: string, attrs: UpdateUserDto): Promise<UserDto> {
    const user: User = await this.findOne({ id });
    Object.assign(user, attrs);

    return (await this.repo.save(user)).toDto();
  }

  @Transactional()
  async verifyUser(user: User): Promise<void> {
    user.isVerified = true;
    await this.repo.save(user);
  }

  async getOne(id: string): Promise<UserDto> {
    const user = await this.repo.findOneBy({ id });

    if (!user) {
      throw new UserNotFoundException();
    }

    return user.toDto();
  }

  async getAll(
    userPageOptionDto: UserPageOptionDto,
  ): Promise<PageDto<UserDto>> {
    const queryBuilder = this.repo
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.members', 'members');

    if (userPageOptionDto.role) {
      queryBuilder.where('user.role = :role', {
        role: userPageOptionDto.role,
      });
    }

    if (userPageOptionDto.q) {
      queryBuilder.searchByString(userPageOptionDto.q, [
        'email',
        'first_name',
        'last_name',
      ]);
    }

    queryBuilder
      .orderBy('user.createdAt', userPageOptionDto.order)
      .skip(userPageOptionDto.skip)
      .take(userPageOptionDto.take);

    const entities: User[] = await queryBuilder.getMany();

    const itemCount: number = await queryBuilder.getCount();

    const pageOptionsDto: PageOptionsDto = userPageOptionDto;

    const pageMetaDto: PageMetaDto = new PageMetaDto({
      itemCount,
      pageOptionsDto,
    });

    if (_.isEmpty(entities)) {
      return new PageDto([], pageMetaDto);
    }

    const userDtos: UserDto[] = [];

    for (const entity of entities) {
      const userDto: UserDto = entity.toDto();
      userDtos.push(userDto);
    }

    return new PageDto(userDtos, pageMetaDto);
  }

  @Transactional()
  async changePassword(user: User, password: string): Promise<void> {
    const passwordHash = await this.getHash(password);
    Object.assign(user, { passwordHash });

    await this.repo.save(user);
  }

  @Transactional()
  async invite(userInviteDto: UserInviteDto): Promise<void> {
    const id = uuidv4();
    const password = GeneratorProvider.generateUuidToString(id);

    const userPayload: User = plainToInstance(User, {
      ...userInviteDto,
      id,
      passwordHash: await this.getHash(password),
      isApproved: true,
    });

    await this.repo.save(userPayload);

    // @todo add to member and assign workspace ID

    const mailPayloadDto: MailPayloadDto = {
      email: userInviteDto.email,
      template: MailTemplateEnum.INVITE,
      name: userInviteDto.firstName
        ? `${userInviteDto.firstName} ${userInviteDto.lastName}`
        : userInviteDto.lastName,
      password,
      memberRole: userInviteDto.memberRole,
    };

    await this.mailService.sendToQueueEmail(mailPayloadDto);
  }

  async findByIds(ids: string[]): Promise<boolean> {
    const userEntities: User[] = await this.repo
      .createQueryBuilder()
      .where('id IN (:...ids)', {
        ids,
      })
      .getMany();

    return userEntities.length === ids.length;
  }

  async getByIds(ids: string[]): Promise<User[]> {
    return this.repo
      .createQueryBuilder()
      .where('id IN (:...ids)', {
        ids,
      })
      .getMany();
  }

  @Transactional()
  async toggleSuspend(userEmailDto: UserEmailDto): Promise<void> {
    const user: User = await this.findOne({ email: userEmailDto.email });

    if (!user) {
      throw new UserNotFoundException();
    }

    await this.repo
      .createQueryBuilder()
      .update()
      .set({
        isSuspended: !user.isSuspended,
      })
      .where('email = :email', {
        email: userEmailDto.email,
      })
      .execute();
  }

  @Transactional()
  async remove(userId: string): Promise<void> {
    const user: User = await this.findOne({ id: userId });

    if (!user) {
      throw new UserNotFoundException();
    }

    await this.repo
      .createQueryBuilder()
      .delete()
      .where('id = :id', { id: userId })
      .execute();
  }

  async getUserDtos(ids: string[]): Promise<UserDto[]> {
    const entities: User[] = await this.getByIds(ids);
    const userDtos: UserDto[] = [];

    for (const entity of entities) {
      const userDto: UserDto = entity.toDto();
      userDtos.push(userDto);
    }

    return userDtos;
  }
}
