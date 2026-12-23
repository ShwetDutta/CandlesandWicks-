import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { handleAdminRequest, type AdminDbClient } from './handler.ts';

Deno.serve(async (req: Request): Promise<Response> =>
  handleAdminRequest(req, {
    createDbClient: (supabaseUrl: string, serviceKey: string) =>
      createClient(supabaseUrl, serviceKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      }) as unknown as AdminDbClient,
    getEnv: (name: string) => Deno.env.get(name),
  })
);
