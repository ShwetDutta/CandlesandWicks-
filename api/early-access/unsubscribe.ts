import { handleUnsubscribeRequest } from '../_lib/handlers.js';

export function GET(request: Request): Promise<Response> {
  return handleUnsubscribeRequest(request);
}

export function POST(request: Request): Promise<Response> {
  return handleUnsubscribeRequest(request);
}
