import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleMapsConfigRequest } from '../../server/apiHandlers.ts';

export default function handler(_req: IncomingMessage, res: ServerResponse) {
  handleMapsConfigRequest(res);
}
