import { handleStatusRequest } from '../_lib/handlers.js';

export function GET(): Response {
  return handleStatusRequest();
}
