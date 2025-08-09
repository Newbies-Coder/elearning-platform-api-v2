import { Injectable } from '@nestjs/common'
import { v2 as cloudinary, ConfigOptions, UploadApiResponse, UploadApiErrorResponse } from 'cloudinary'
import { ImageBufferNotFoundException, UploadToCloudinaryFailedException } from '../constants/file-error.constant'
import { CLOUDINARY_CONSTANTS } from '../constants/cloudinary.constant'
import { AVATAR_IMAGE_CONFIG as CFG, SUPPORTED_IMAGE_MIME as MIME } from '../constants/cloudinary.constant'
import path from 'path'
import sharp from 'sharp'

@Injectable()
export class CloudinaryService {
  private readonly cloudinaryConfig: ConfigOptions
  private readonly defaultFolder: string

  constructor() {
    this.cloudinaryConfig = {
      cloud_name: CLOUDINARY_CONSTANTS.NAME,
      api_key: CLOUDINARY_CONSTANTS.API_KEY,
      api_secret: CLOUDINARY_CONSTANTS.API_SECRET,
    }
    this.defaultFolder = CLOUDINARY_CONSTANTS.DEFAULT_FOLDER
    cloudinary.config(this.cloudinaryConfig)
  }

  /** Build a clean, URL-safe public_id from original filename */
  private toPublicId(originalName: string): string {
    const base = path.parse(originalName).name
    const noAccents = base.normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    return noAccents
      .trim()
      .toLowerCase()
      .replace(/[\s_]+/g, '-')                         // spaces/underscores -> hyphen
      .replace(/[^a-z0-9-]+/g, '')                     // strip unsafe chars
      .replace(/-+/g, '-')                             // collapse multiple hyphens
      .slice(0, CFG.PUBLIC_ID_MAX_LEN)
  }

  /** Create an optimized square avatar buffer using Sharp (reads sizes from constants) */
  private async toAvatarBuffer(file: Express.Multer.File): Promise<Buffer> {
    const img = sharp(file.buffer)
      .rotate()
      .resize(CFG.SIZE, CFG.SIZE, { fit: CFG.FIT, position: CFG.POSITION })

    const mime = file.mimetype.toLowerCase()
    // Choose output encoder based on MIME; fall back to JPEG for safety.
    if (mime.includes('jpeg') || mime.includes('jpg') || mime === MIME.JPEG || mime === MIME.JPG) {
      return img.jpeg({ quality: CFG.JPEG_QUALITY, mozjpeg: true }).toBuffer()
    }
    if (mime.includes('png') || mime === MIME.PNG) {
      return img.png({ compressionLevel: CFG.PNG_COMPRESSION_LEVEL, adaptiveFiltering: true }).toBuffer()
    }
    if (mime.includes('webp') || mime === MIME.WEBP) {
      return img.webp({ quality: CFG.WEBP_QUALITY }).toBuffer()
    }
    // default
    return img.jpeg({ quality: CFG.JPEG_QUALITY, mozjpeg: true }).toBuffer()
  }

  /**
   * Upload optimized avatar and return secure URL.
   * All “magic numbers” are now centralized in constants.
   */
  async uploadImage(file: Express.Multer.File): Promise<string> {
    if (!file?.buffer) throw ImageBufferNotFoundException
    // Preprocess & compress locally before upload to reduce bandwidth and storage
    const optimizedBuffer = await this.toAvatarBuffer(file)

     // Ensure we have a stable, URL-safe public_id
    const publicId = this.toPublicId(file.originalname) || 'file'

    const uploadOnce = () =>
      new Promise<string>((resolve, reject) => {
        const opts = {
          folder: this.defaultFolder,
          resource_type: 'image' as const,
          public_id: publicId,
          use_filename: CFG.USE_FILENAME,
          unique_filename: CFG.UNIQUE_FILENAME,
          overwrite: CFG.OVERWRITE,
          timeout: CFG.TIMEOUT_MS,
        }

        const stream = cloudinary.uploader.upload_stream(
          opts,
          (error: UploadApiErrorResponse | undefined, result: UploadApiResponse | undefined) => {
            if (error || !result) return reject(UploadToCloudinaryFailedException)
            resolve(result.secure_url)
          },
        )

        stream.end(optimizedBuffer)
      })
    // Basic retry strategy: try once, then one more time on failure
    try {
      return await uploadOnce()
    } catch {
      return await uploadOnce()
    }
  }
}
