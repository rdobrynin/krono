import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';

import { UseDto } from '../../../common/decorators/use-dto.decorators';
import { AbstractEntity } from '../../../common/entites/abstract.entity';
import { User } from '../user/user.entity';
import { MemberDto } from './dto/member.dto';
import { RoleEnum } from './enums/role.enum';
import { StatusEnum } from './enums/status.enum';

@Entity()
@UseDto(MemberDto)
@Index(['user', 'role'], { unique: true })
export class Member extends AbstractEntity<MemberDto> {
  @Column()
  workspaceReferenceId: string;

  @Column()
  userReferenceId: string;

  @Column({ type: 'enum', enum: RoleEnum, default: RoleEnum.CO_WORKER })
  role: RoleEnum;

  @Column({ type: 'enum', enum: StatusEnum, default: StatusEnum.ACTIVE })
  status: StatusEnum;

  @ManyToOne(() => User, (user) => user.members, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  @JoinColumn({ name: 'user_reference_id' })
  user: User;
}
