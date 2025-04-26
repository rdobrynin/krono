import { Column, Entity, OneToMany } from 'typeorm';

import { UserDto } from './dto/user.dto';
import { RoleEnum } from './enums/role.enum';
import { UseDto } from '../../../common/decorators/use-dto.decorators';
import { AbstractEntity } from '../../../common/entites/abstract.entity';
import { Member } from '../member/member.entity';

@Entity()
@UseDto(UserDto)
export class User extends AbstractEntity<UserDto> {
  @Column({ unique: true })
  email: string;

  @Column()
  passwordHash: string;

  @Column({ nullable: true })
  refreshToken: null | string;

  @Column({ default: null })
  firstName: null | string;

  @Column({ default: null })
  lastName: null | string;

  @Column({ default: null })
  avatarUrl: null | string;

  @Column({ type: 'boolean', default: false })
  isVerified: boolean;

  @Column({ type: 'boolean', default: false })
  isSuspended: boolean;

  @Column({ type: 'enum', enum: RoleEnum, default: RoleEnum.USER })
  role: RoleEnum;

  @OneToMany(() => Member, (member) => member.user, { eager: true })
  members?: Member[];
}
