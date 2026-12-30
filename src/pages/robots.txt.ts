import type { APIRoute } from 'astro';
import site from '../data/site.json';

// Роботы поиска и ответов нейросетей: Алиса и Яндекс, Google, Bing, ChatGPT, Perplexity, Claude. Запрет YandexAdditional убирает сайт из ответов Алисы.
// Роботы, которые собирают тексты для обучения (GPTBot, ClaudeBot, Google-Extended), попадают в общее правило. Пускать ли их, решает владелец
const answers = ['YandexBot', 'YandexAdditional', 'YandexAdditionalBot', 'Googlebot', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Perplexity-User', 'Claude-SearchBot', 'Claude-User'];
const marks = ['etext', 'yclid', 'ysclid', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'massiv', 'ruchnoi'];
const open = [
  '# Поиск и ответы нейросетей', ...answers.map((name) => `User-agent: ${name}`), 'Allow: /', '',
  '# Все остальные', 'User-agent: *', 'Allow: /', '',
  '# Рекламные метки в адресах, правило Яндекса для всех разделов файла', `Clean-param: ${marks.join('&')}`, '',
  `Sitemap: ${site.url}/sitemap.xml`, ''];
const closed = ['# Сайт в разработке: закрыт от индексации. Открыть: openToSearch в src/data/site.json', 'User-agent: *', 'Disallow: /', ''];

export const GET: APIRoute = () => new Response((site.openToSearch ? open : closed).join('\n'));
