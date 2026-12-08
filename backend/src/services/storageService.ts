import { del, get, put } from '@vercel/blob';
import fs from 'fs';
import path from 'path';
import { Readable } from 'stream';
import type { ReadableStream as WebReadableStream } from 'stream/web';
import { env } from '../config/env';

export type StorageFolder = 'photos' | 'documents';

export const PHOTOS_DIR = path.join(env.upload.dir, 'photos');
export const DOCUMENTS_DIR = path.join(env.upload.dir, 'documents');

export function ensureUploadDirs(): void {
  fs.mkdirSync(PHOTOS_DIR, { recursive: true });
  fs.mkdirSync(DOCUMENTS_DIR, { recursive: true });
}

export function isBlobStorageEnabled(): boolean {
  if (env.isTest) {
    return false;
  }
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
}

function getLocalFolderPath(folder: StorageFolder): string {
  return folder === 'photos' ? PHOTOS_DIR : DOCUMENTS_DIR;
}

function getBlobPathname(folder: StorageFolder, fileName: string): string {
  return `${folder}/${path.basename(fileName)}`;
}

function resolveLocalFilePath(folder: StorageFolder, fileName: string): string {
  const baseDir = path.resolve(getLocalFolderPath(folder));
  const safeBaseName = path.basename(fileName);
  const resolved = path.resolve(baseDir, safeBaseName);
  if (!resolved.startsWith(baseDir + path.sep) && resolved !== baseDir) {
    throw new Error('Invalid local storage path');
  }
  return resolved;
}

export async function saveStoredFile(
  folder: StorageFolder,
  fileName: string,
  content: Buffer,
  contentType: string
): Promise<void> {
  const safeName = path.basename(fileName);

  if (isBlobStorageEnabled()) {
    await put(getBlobPathname(folder, safeName), content, {
      access: 'private',
      contentType,
      addRandomSuffix: false,
      allowOverwrite: true,
    });
    return;
  }

  ensureUploadDirs();
  const targetPath = resolveLocalFilePath(folder, safeName);
  await fs.promises.writeFile(targetPath, content);
}

export async function readStoredFileStream(
  folder: StorageFolder,
  fileName: string
): Promise<{ stream: Readable; contentType?: string; sizeBytes?: number } | null> {
  const safeName = path.basename(fileName);

  if (isBlobStorageEnabled()) {
    const result = await get(getBlobPathname(folder, safeName), {
      access: 'private',
    });
    if (!result || result.statusCode !== 200 || !result.stream) {
      return null;
    }
    return {
      stream: Readable.fromWeb(result.stream as unknown as WebReadableStream),
      contentType: result.blob.contentType,
      sizeBytes: result.blob.size,
    };
  }

  const targetPath = resolveLocalFilePath(folder, safeName);
  if (!fs.existsSync(targetPath)) {
    return null;
  }

  const stat = await fs.promises.stat(targetPath);
  return {
    stream: fs.createReadStream(targetPath),
    sizeBytes: stat.size,
  };
}

export async function deleteStoredFile(folder: StorageFolder, fileName?: string): Promise<void> {
  if (!fileName) return;
  const safeName = path.basename(fileName);

  if (isBlobStorageEnabled()) {
    try {
      await del(getBlobPathname(folder, safeName));
    } catch {
      // Non-fatal if already missing from Blob store
    }
    return;
  }

  const targetPath = resolveLocalFilePath(folder, safeName);
  if (fs.existsSync(targetPath)) {
    await fs.promises.unlink(targetPath);
  }
}
