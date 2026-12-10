import type {Request,Response,NextFunction} from 'express';
import {HttpError} from '../utils/http.js';
export function originGuard(req:Request,_res:Response,next:NextFunction){if(['GET','HEAD','OPTIONS'].includes(req.method)||req.path.endsWith('/callback')||req.path.endsWith('/ipn'))return next();const origin=req.get('origin');if(origin&&origin!==process.env.WEB_ORIGIN)return next(new HttpError(403,'Untrusted request origin'));next();}
