import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator';

import { StringFieldOptional } from '../decorators/field.decorators';
import { OrderEnum } from '../enums/order.enum';

export class PageOptionsDto {
  @ApiPropertyOptional({ enum: OrderEnum, default: OrderEnum.ASC })
  @IsEnum(OrderEnum)
  @IsOptional()
  readonly order?: OrderEnum = OrderEnum.ASC;

  @ApiPropertyOptional({
    minimum: 1,
    default: 1,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  readonly page?: number = 1;

  @ApiPropertyOptional({
    minimum: 1,
    maximum: 50,
    default: 10,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  @IsOptional()
  readonly take?: number = 10;

  @StringFieldOptional()
  q?: string;

  get skip(): number {
    return (this.page - 1) * this.take;
  }
}
