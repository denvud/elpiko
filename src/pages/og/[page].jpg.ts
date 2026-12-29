import type { APIRoute } from 'astro';
import { cards, draw } from '../../lib/og';

export const getStaticPaths = () => Object.keys(cards).map((page) => ({ params: { page } }));
export const GET: APIRoute = async ({ params }) => new Response(new Uint8Array(await draw(cards[params.page!])), { headers: { 'Content-Type': 'image/jpeg' } });
