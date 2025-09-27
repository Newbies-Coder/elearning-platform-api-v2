import { BadRequestException, Type, NestInterceptor } from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { SUPPORTED_DOC_MIME } from 'src/shared/constants/cloudinary.constant'

/**
 * PdfUploadInterceptor
 *
 * Only PDF files are allowed (mimetype = application/pdf).
 *  Usage in the controller
 * @UseInterceptors(PdfUploadInterceptor)
 * async uploadPdf(@UploadedFile() file: Express.Multer.File) { ... }
 */
export function PdfUploadInterceptor(fieldName = 'file'): Type<NestInterceptor> {
  const pdfFileFilter = (req: any, file: Express.Multer.File, cb: any) => {
    if (file.mimetype !== SUPPORTED_DOC_MIME.PDF) {
      return cb(new BadRequestException('Only PDF files are allowed!'), false)
    }
    cb(null, true)
  }

  return FileInterceptor(fieldName, {
    fileFilter: pdfFileFilter,
  })
}
