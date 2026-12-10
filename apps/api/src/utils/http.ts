import type { Request, Response, NextFunction } from 'express';
export class HttpError extends Error { constructor(public status:number, message:string){super(message);} }
export const asyncHandler = (fn:(req:Request,res:Response,next:NextFunction)=>Promise<unknown>) => (req:Request,res:Response,next:NextFunction)=>Promise.resolve(fn(req,res,next)).catch(next);
export const pageParams = (req:Request) => { const page=Math.max(1,Number(req.query.page)||1); const limit=Math.min(50,Math.max(1,Number(req.query.limit)||12)); return {page,limit,skip:(page-1)*limit}; };
