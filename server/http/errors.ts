import type { NextFunction, Request, Response } from 'express';

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly code = 'REQUEST_FAILED',
    public readonly details?: unknown
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    void Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function errorHandler(
  error: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (res.headersSent) return;
  if (error instanceof HttpError) {
    res.status(error.status).json({
      error: error.code,
      message: error.message,
      details: error.details,
      requestId: req.requestId,
    });
    return;
  }
  const pgCode =
    error && typeof error === 'object' && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';
  if (pgCode === '23505') {
    res.status(409).json({
      error: 'CONFLICT',
      message: 'The record already exists.',
      requestId: req.requestId,
    });
    return;
  }
  if (error && typeof error === 'object' && 'name' in error) {
    const name = String((error as { name?: unknown }).name);
    if (name === 'MulterError') {
      res.status(413).json({
        error: 'UPLOAD_REJECTED',
        message: 'The uploaded file is missing or exceeds the upload limit.',
        requestId: req.requestId,
      });
      return;
    }
  }
  console.error(
    JSON.stringify({
      level: 'error',
      event: 'unhandled_request_error',
      requestId: req.requestId,
      method: req.method,
      path: req.route?.path ?? req.path,
      errorName: error instanceof Error ? error.name : 'UnknownError',
      errorCode:
        error && typeof error === 'object' && 'code' in error
          ? String((error as { code?: unknown }).code)
          : undefined,
      errorMessage:
        error instanceof Error ? error.message.replace(/\s+/g, ' ').slice(0, 300) : undefined,
    })
  );
  res.status(500).json({
    error: 'INTERNAL_ERROR',
    message: 'The server could not complete the request.',
    requestId: req.requestId,
  });
}
