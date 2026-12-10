import type { Request, Response, NextFunction } from 'express';
import { jwtVerify, SignJWT } from 'jose';
import { prisma } from '../db.js';
import { HttpError } from '../utils/http.js';
const secret=()=>new TextEncoder().encode(process.env.JWT_SECRET ?? '');
export type AuthUser={id:string;role:'CUSTOMER'|'ADMIN'|'STAFF';email:string};
declare global { namespace Express { interface Request { user?:AuthUser } } }
export async function signSession(user:AuthUser){return new SignJWT({role:user.role,email:user.email}).setProtectedHeader({alg:'HS256'}).setSubject(user.id).setIssuedAt().setExpirationTime('7d').sign(secret());}
export async function requireAuth(req:Request,_res:Response,next:NextFunction){try{const token=req.cookies?.session;if(!token)throw new HttpError(401,'Authentication required');const {payload}=await jwtVerify(token,secret());const id=String(payload.sub);const user=await prisma.user.findUnique({where:{id},select:{id:true,email:true,role:true,isActive:true}});if(!user||!user.isActive)throw new HttpError(401,'Session is no longer valid');req.user={id:user.id,email:user.email,role:user.role};next();}catch(e){next(e instanceof HttpError?e:new HttpError(401,'Invalid or expired session'));}}
export function requireRole(...roles:Array<'ADMIN'|'STAFF'>){return (req:Request,_res:Response,next:NextFunction)=>{if(!req.user||!roles.includes(req.user.role as 'ADMIN'|'STAFF'))return next(new HttpError(403,'Insufficient permissions'));next();};}
