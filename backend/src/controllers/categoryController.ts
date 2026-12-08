import { Request, Response } from 'express';
import { SERVICE_CATEGORIES } from '../config/categories';
import { sendSuccess } from '../utils/ApiResponse';

export async function listCategoriesController(_req: Request, res: Response) {
  return sendSuccess(res, 200, 'Service categories retrieved', SERVICE_CATEGORIES);
}
