import { Router } from 'express';
import { upload } from '../middleware/upload';
import { authenticateToken } from '../middleware/auth';
import path from 'path';

const router = Router();

// 单文件上传
router.post(
  '/single',
  authenticateToken,
  upload.single('file'),
  (req, res) => {
    if (!req.file) {
      res.status(400).json({ error: '没有上传文件' });
      return;
    }

    const fileUrl = `/uploads/${req.file.filename}`;
    res.json({
      message: '文件上传成功',
      fileUrl,
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
    });
  }
);

// 多文件上传
router.post(
  '/multiple',
  authenticateToken,
  upload.array('files', 10),
  (req, res) => {
    if (!req.files || (req.files as Express.Multer.File[]).length === 0) {
      res.status(400).json({ error: '没有上传文件' });
      return;
    }

    const files = (req.files as Express.Multer.File[]).map((file) => ({
      fileUrl: `/uploads/${file.filename}`,
      filename: file.filename,
      originalName: file.originalname,
      size: file.size,
    }));

    res.json({
      message: '文件上传成功',
      files,
    });
  }
);

export default router;
