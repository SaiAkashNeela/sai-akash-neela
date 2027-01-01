import { handleApi } from '../../../src/links/handlers.js';

export const onRequest = ({ request, env }) => handleApi(request, env);
