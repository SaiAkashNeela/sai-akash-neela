import { handlePage } from '../../src/links/handlers.js';

export const onRequest = ({ request, env }) => handlePage(request, env);
