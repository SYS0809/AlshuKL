import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleWeatherSummaryRequest } from '../../server/apiHandlers.ts';

export default async function handler(
  _req: IncomingMessage,
  res: ServerResponse
) {
  await handleWeatherSummaryRequest(res);
}
