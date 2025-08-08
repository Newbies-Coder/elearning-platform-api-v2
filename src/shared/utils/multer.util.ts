import { InvalidImageTypeException } from '../constants/file-error.constant'

export const multerOptions = {
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req: any, file: Express.Multer.File, cb: any) => {
    if (!/^image\/(png|jpe?g|webp|gif)$/i.test(file.mimetype)) {
      return cb(InvalidImageTypeException, false)
    }
    cb(null, true)
  },
}