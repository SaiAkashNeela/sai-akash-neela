import list from '../../links.json';
import { respond } from '../../src/links/respond.js';

export const onRequestGet = ({ params }) => respond(list, params.slug);
