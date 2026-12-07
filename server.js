import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import { Bot, InlineKeyboard } from 'grammy';
import { createClient } from '@supabase/supabase-js';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { PORT = 10000, BOT_TOKEN, WEBAPP_URL, SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
const root = path.dirname(fileURLToPath(import.meta.url));
const app = Fastify({ logger: true, trustProxy: true });
const db = SUPABASE_URL && SUPABASE_SECRET_KEY
  ? createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, { auth: { persistSession: false } })
  : null;

function verifyInitData(raw) {
  if (!BOT_TOKEN || !raw) return null;
  const params = new URLSearchParams(raw);
  const hash = params.get('hash');
  const authDate = Number(params.get('auth_date'));
  if (!hash || !authDate || Date.now() / 1000 - authDate > 86400 || authDate > Date.now() / 1000 + 60) return null;
  params.delete('hash');
  const data = [...params.entries()].sort(([a],[b]) => a < b ? -1 : a > b ? 1 : 0).map(([k,v]) => `${k}=${v}`).join('\n');
  const secret = crypto.createHmac('sha256', 'WebAppData').update(BOT_TOKEN).digest();
  const expected = crypto.createHmac('sha256', secret).update(data).digest('hex');
  const a = Buffer.from(expected, 'hex'), b = Buffer.from(hash, 'hex');
  if (a.length !== b.length || !crypto.timingSafeEqual(a,b)) return null;
  try { return JSON.parse(params.get('user') || 'null'); } catch { return null; }
}

app.register(fastifyStatic, { root, prefix: '/' });
app.get('/health', async () => ({ ok: true, app: 'GazyavaKaz', database: !!db, bot: !!BOT_TOKEN }));
app.get('/api/me', async (req, reply) => {
  const user = verifyInitData(String(req.headers['x-telegram-init-data'] || ''));
  if (!user) return reply.code(401).send({ error: 'Откройте приложение через Telegram' });
  if (!db) return reply.code(503).send({ error: 'Supabase не настроен' });
  const { data, error } = await db.from('profiles').upsert({
    telegram_id: user.id,
    username: user.username || null,
    first_name: user.first_name || null,
    last_name: user.last_name || null,
    updated_at: new Date().toISOString()
  }, { onConflict: 'telegram_id' }).select('telegram_id,username,first_name,created_at').single();
  if (error) {
    req.log.error(error);
    return reply.code(500).send({ error: 'Не удалось загрузить профиль' });
  }
  return { user: data };
});

let bot;
if (BOT_TOKEN) {
  bot = new Bot(BOT_TOKEN);
  bot.command('start', async ctx => {
    if (!WEBAPP_URL) return ctx.reply('Бот запущен. Добавьте WEBAPP_URL в переменные Render.');
    const keyboard = new InlineKeyboard().webApp('🎮 Открыть GazyavaKaz', WEBAPP_URL);
    await ctx.reply('Добро пожаловать в GazyavaKaz! Нажмите кнопку, чтобы открыть приложение.', { reply_markup: keyboard });
  });
  bot.catch(err => app.log.error(err, 'Telegram bot error'));
  bot.api.deleteWebhook({ drop_pending_updates: true }).then(() => bot.start({ onStart: info => app.log.info({ username: info.username }, 'Telegram bot polling started') })).catch(err => app.log.error(err, 'Bot polling failed'));
}

const stop = async () => { if (bot) await bot.stop(); await app.close(); process.exit(0); };
process.once('SIGINT', stop); process.once('SIGTERM', stop);
try { await app.listen({ port: Number(PORT), host: '0.0.0.0' }); }
catch (err) { app.log.error(err); process.exit(1); }
