import type { ArgumentMetadata, PipeTransform } from '@nestjs/common';
import { BadRequestException, Injectable } from '@nestjs/common';
// import { fromBuffer } from 'file-type';

// import { ApiConfigService } from '../../shared/services/api-config.service';
// import { MimeTypeEnum } from '../enums/mime-type.enum';
// import { InvalidFileSizeException } from '../exceptions/invalid-file-size-exception';
// import { InvalidMimeTypeException } from '../exceptions/invalid-mimetype-exception';

@Injectable()
export class ParseFile implements PipeTransform {
  async transform(
    file: Express.Multer.File,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    metadata: ArgumentMetadata,
  ): Promise<Express.Multer.File> {
    if (file === undefined || file === null) {
      throw new BadRequestException('Validation failed (file expected)');
    }

    // const fileTypeResult = await fromBuffer(file.buffer);

    // if (!Object.values<string>(MimeTypeEnum).includes(fileTypeResult.mime)) {
    //   throw new InvalidMimeTypeException();
    // }
    //
    // if (file.size >= this.apiConfigService.videoUploadConfig.videoMaxSize) {
    //   throw new InvalidFileSizeException();
    // }

    return file;
  }
}
