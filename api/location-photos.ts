import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleLocationPhotosRequest } from '../server/apiHandlers.ts';

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
) {
  await handleLocationPhotosRequest(req, res);
}
