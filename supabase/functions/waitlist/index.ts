import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';
import {
  getServiceSecretKey,
  handleWaitlistRequest,
  type WaitlistDbClient,
  type WaitlistRealtimeAction,
} from './handler.ts';

async function sendWaitlistRealtimeBroadcast(
  supabaseUrl: string,
  serviceKey: string,
  action: WaitlistRealtimeAction
): Promise<void> {
  if (!supabaseUrl || !serviceKey) return;
  try {
    await fetch(`${supabaseUrl.replace(/\/+$/, '')}/realtime/v1/api/broadcast`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
      },
      body: JSON.stringify({
        messages: [
          {
            topic: 'waitlist-admin-events',
            event: 'waitlist_updated',
            payload: { action },
            private: true,
          },
        ],
      }),
    });
  } catch {
    // Non-fatal: admin console also reconciles periodically and on focus
  }
}

Deno.serve(async (req: Request): Promise<Response> => {
  const getEnv = (name: string) => Deno.env.get(name);
  const supabaseUrl = getEnv('SUPABASE_URL') ?? '';
  const serviceKey = getServiceSecretKey(getEnv);

  return handleWaitlistRequest(req, {
    createDbClient: (url: string, key: string) =>
      createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false },
      }) as unknown as WaitlistDbClient,
    getEnv,
    broadcastUpdate: (action) => sendWaitlistRealtimeBroadcast(supabaseUrl, serviceKey, action),
  });
});
