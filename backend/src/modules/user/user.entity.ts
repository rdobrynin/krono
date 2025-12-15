import { Column, Entity } from 'typeorm';

import { UseDto } from '../../common/decorators/use-dto.decorators';
import { AbstractEntity } from '../../common/entites/abstract.entity';
import { UserDto } from './dto/user.dto';
import { RoleEnum } from './enums/role.enum';
import { BooleanFieldOptional } from '../../common/decorators/field.decorators';

@Entity({ name: 'users' })
@UseDto(UserDto)
export class User extends AbstractEntity<UserDto> {
  @Column({ unique: true })
  email: string;

  @Column()
  passwordHash: string;

  @Column({ nullable: true, type: 'varchar' })
  refreshToken?: null | string;

  @Column({ default: null })
  firstName: null | string;

  @Column({ default: null })
  lastName: null | string;

  @Column({ default: null })
  avatarUrl: null | string;

  @Column({ nullable: true, type: 'varchar' })
  password!: string | null;

  @Column({ type: 'boolean', default: false })
  isVerified: boolean;

  @BooleanFieldOptional()
  isActive?: boolean;

  @Column({ type: 'enum', enum: RoleEnum, default: RoleEnum.USER })
  role: RoleEnum;
}
