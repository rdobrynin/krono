import { PageMetaDto } from '../../../src/common/dto/page-meta.dto';
import { PageOptionsDto } from '../../../src/common/dto/page-options.dto';

export const pageOptionsMock: PageOptionsDto = new PageOptionsDto();

export const pageMetaDtoMock: PageMetaDto = new PageMetaDto({
  pageOptionsDto: pageOptionsMock,
  itemCount: 1,
});
