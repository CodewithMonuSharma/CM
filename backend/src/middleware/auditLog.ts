import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { AuditLog } from '../models/AuditLog';
import { AuthRequest } from './auth';

export const auditLog = (action: string, entityType: string) => {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    res.on('finish', async () => {
      if (res.statusCode < 400 && req.user) {
        try {
          const paramId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
          const entityId = paramId && mongoose.Types.ObjectId.isValid(paramId)
            ? new mongoose.Types.ObjectId(paramId)
            : undefined;
          await AuditLog.create({
            userId: req.user.userId,
            entityType,
            entityId,
            action,
            metadata: { method: req.method, url: req.url, body: req.body },
            ipAddress: req.ip,
          });
        } catch (err) {
          // Silent fail for audit logs
        }
      }
    });
    next();
  };
};
