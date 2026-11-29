import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleRoutePathRequest } from '../server/apiHandlers.ts';

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
) {
  await handleRoutePathRequest(req, res);
}
