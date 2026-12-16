import { handleStep2Request } from '../_lib/handlers.js';

export function POST(request: Request): Promise<Response> {
  return handleStep2Request(request);
}
