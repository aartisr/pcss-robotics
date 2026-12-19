import { authHandler } from '../../server/auth.js';
export const GET = (request: Request) => authHandler(request, 'callback');
