import { handleApi } from '../../../src/links/handlers.js';

export const onRequest = ({ request, env, params }) => handleApi(request, env, params.id);
