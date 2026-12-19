import { authHandler } from '../../server/auth.js';
export const POST = (request: Request) => authHandler(request, 'logout');
