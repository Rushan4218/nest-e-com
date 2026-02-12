import { Module, OnModuleInit } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import path from 'path';
import fs from 'fs';
import { diskStorage } from 'multer';

const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');

@Module({
  imports: [
    MulterModule.register({
      storage: diskStorage({
        destination: UPLOAD_DIR,
        filename: (_, file, cb) => {
          const timeStamp = Date.now();
          const sanitized = file.originalname.replace(/\s/g, '_');
          cb(null, `${timeStamp}-${sanitized}`);
        },
      }),
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
        files: 6, // Maximum 6 files allowed
      },
    }),
  ],
  exports: [MulterModule],
})
export class UploadModule implements OnModuleInit {
  onModuleInit() {
    if (!fs.existsSync(UPLOAD_DIR)) {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    }
  }
}
