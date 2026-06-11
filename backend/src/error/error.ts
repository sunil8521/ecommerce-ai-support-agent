import type { Request, Response, NextFunction } from "express";

export default class ERROR_CLASS extends Error {
    public statusCode: number;
    public status: boolean;

    constructor(statusCode: number, message: string) {
        super(message);
        this.statusCode = statusCode;
        this.status = false;

        // Restore prototype chain
        Object.setPrototypeOf(this, new.target.prototype);
    }
}

type AsyncRequestHandler = (
    req: Request,
    res: Response,
    next: NextFunction
) => Promise<any> | any;

export const ASYNC_HANDLER = (fn: AsyncRequestHandler) => {
    return (req: Request, res: Response, next: NextFunction): void => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};