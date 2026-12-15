// Resgata na API do Resend o status dos emails que já saíram (entregue, bounce, aberto, clicado)
// e grava em email_eventos. Serve pros envios feitos antes do webhook existir.
// Chamar com: POST { limite: 150 }  (roda em lotes por causa do limite de requisições do Resend)
//
// Auth (igual ao email-log): x-sched-key = SCHED_SECRET (curl da Lara) OU sessão de admin do painel
//       (Authorization: Bearer <jwt> + usuarios.role = 'admin'). A chave anon pública não passa.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const CHAVE = Deno.env.get("RESEND_API_KEY")!;
const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-sched-key",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // ---- quem está chamando? ----
  const segredo = Deno.env.get("SCHED_SECRET") || "";
  let autorizado = !!segredo && (req.headers.get("x-sched-key") || "") === segredo;
  if (!autorizado) {
    const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
    if (jwt && jwt !== (Deno.env.get("SUPABASE_ANON_KEY") || "")) {
      const { data: u } = await sb.auth.getUser(jwt);
      if (u?.user?.id) {
        const { data: perfil } = await sb.from("usuarios").select("role").eq("id", u.user.id).maybeSingle();
        autorizado = perfil?.role === "admin";
      }
    }
  }
  if (!autorizado) return new Response("forbidden", { status: 403, headers: cors });

  const body = await req.json().catch(() => ({}));
  // lote limitado: 1 chamada ao Resend a cada 600 ms, então 150 já leva ~90 s
  const limite = Math.max(1, Math.min(Number(body?.limite) || 100, 150));

  // envios que ainda não têm nenhum evento salvo
  const { data: pendentes, error } = await sb.rpc("emails_sem_evento", { limite });
  if (error) {
    console.error("email-resgate rpc", error.message);
    return new Response(JSON.stringify({ ok: false, erro: "falha ao listar pendentes" }), {
      status: 500, headers: { ...cors, "Content-Type": "application/json" },
    });
  }

  let salvos = 0, falhas = 0; let primeiroErro: string | null = null;
  for (const linha of pendentes ?? []) {
    try {
      const r = await fetch(`https://api.resend.com/emails/${linha.resend_id}`, {
        headers: { Authorization: `Bearer ${CHAVE}` },
      });
      if (!r.ok) {
        falhas++;
        const txt = (await r.text()).slice(0, 160);
        console.error("email-resgate resend", r.status, txt); // detalhe só no log, nunca na resposta
        if (!primeiroErro) primeiroErro = `Resend respondeu ${r.status}`;
        await espera(600); continue;
      }
      const e = await r.json();
      const ultimo = e.last_event ? `email.${e.last_event}` : null;
      if (ultimo) {
        await sb.from("email_eventos").insert({
          resend_id: linha.resend_id,
          tipo: ultimo,
          email: Array.isArray(e.to) ? e.to[0] : e.to,
          assunto: e.subject ?? linha.assunto,
          ocorrido_em: e.created_at ?? null,
          payload: { origem: "resgate", ...e },
        });
        salvos++;
      }
    } catch (_e) { falhas++; }
    await espera(600); // respeita o limite de 2 por segundo do Resend
  }

  return new Response(JSON.stringify({ ok: true, verificados: pendentes?.length ?? 0, salvos, falhas, primeiroErro }), {
    headers: { ...cors, "Content-Type": "application/json" },
  });
});
