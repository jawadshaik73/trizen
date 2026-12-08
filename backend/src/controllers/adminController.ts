import { Request, Response } from 'express';
import {
  getAdminDashboardStats,
  getProviderDetailForAdmin,
  listAllProviders,
  ListProvidersQuery,
  reviewProviderApplication,
} from '../services/adminService';
import { sendSuccess } from '../utils/ApiResponse';

export async function getDashboardStatsController(_req: Request, res: Response) {
  const stats = await getAdminDashboardStats();
  return sendSuccess(res, 200, 'Dashboard statistics retrieved', stats);
}

export async function listProvidersController(req: Request, res: Response) {
  const query = req.query as unknown as ListProvidersQuery;
  const result = await listAllProviders(query);
  return sendSuccess(res, 200, 'Provider applications retrieved', result.items, result.pagination);
}

export async function getProviderDetailController(req: Request, res: Response) {
  const providerId = String(req.params.id || '');
  const result = await getProviderDetailForAdmin(providerId);
  return sendSuccess(res, 200, 'Provider details retrieved', result);
}

export async function reviewProviderController(req: Request, res: Response) {
  const providerId = String(req.params.id || '');
  const result = await reviewProviderApplication(providerId, req.user!, req.body);
  return sendSuccess(
    res,
    200,
    `Application status updated to ${req.body.status}`,
    result
  );
}
