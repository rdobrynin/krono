import { Expose } from 'class-transformer';

export class ClientAbstractDto {
  @Expose()
  id: string;

  @Expose()
  name: string;
}
