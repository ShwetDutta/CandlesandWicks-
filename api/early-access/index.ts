import { handleStep1Request } from '../_lib/handlers.js';

export function POST(request: Request): Promise<Response> {
  return handleStep1Request(request);
}
