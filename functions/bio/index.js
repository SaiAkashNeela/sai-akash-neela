import list from '../../links.json';
import { respond } from '../../src/links/respond.js';

export const onRequestGet = () => respond(list);
