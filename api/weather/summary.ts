import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleWeatherSummaryRequest } from '../../server/apiHandlers';

export default async function handler(
  _req: IncomingMessage,
  res: ServerResponse
) {
  await handleWeatherSummaryRequest(res);
}
