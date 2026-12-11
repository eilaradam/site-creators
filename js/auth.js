/* ── Auth Module · Site Creators ── */
(function() {
    'use strict';

    const SUPABASE_URL = 'https://mfrmnquvwwuxraqgemyh.supabase.co';
    const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1mcm1ucXV2d3d1eHJhcWdlbXloIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIwNDI1NDIsImV4cCI6MjA4NzYxODU0Mn0.zmsi08dV5L1IlXJSr34vOii71w0g0OsD5_5DKio5g-o';

    let sb = null;
    function initSb() {
        if (sb) return sb;
        try { sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY); } catch (e) {}
        return sb;
    }
    initSb();

    /* ── Segundo fator: só pergunta pra quem já cadastrou um celular ── */
    let pedindo = null;
    function garantirCodigo() {
        if (!pedindo) pedindo = conferirCodigo().finally(() => { pedindo = null; });
        return pedindo;
    }

    async function conferirCodigo() {
        const { data: nivel } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
        if (nivel && nivel.currentLevel === 'aal2') return;
        const { data: f, error } = await sb.auth.mfa.listFactors();
        if (error) throw error;
        if (!f.totp.length) return;
        await pedirCodigo(f.totp);
    }

    /** Confere o código nos celulares cadastrados. Devolve true quando um deles aceita. */
    async function testarCodigo(fatores, codigo) {
        let falha = null;
        for (const x of fatores) {
            const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: x.id, code: codigo });
            if (!error) return true;
            if (error.code !== 'mfa_verification_failed' && !/invalid totp/i.test(error.message || '')) falha = error;
        }
        if (falha) throw falha;
        return false;
    }

    function pedirCodigo(fatores) {
        return new Promise((ok) => {
            const d = document.createElement('div');
            d.setAttribute('role', 'dialog');
            d.setAttribute('aria-modal', 'true');
            d.setAttribute('aria-labelledby', 'codigoTitulo');
            d.style.cssText = 'position:fixed;inset:0;z-index:2147483647;visibility:visible;background:#F1F0EA;color:#141414;display:grid;place-items:center;padding:24px;overflow:auto;font-family:"Be Vietnam Pro",system-ui,sans-serif';
            d.innerHTML = '<form style="width:100%;max-width:360px;display:grid;gap:14px" novalidate>' +
                '<h1 id="codigoTitulo" style="font:600 30px/1.15 inherit;font-family:inherit;letter-spacing:-.03em;margin:0">Seu código</h1>' +
                '<label for="codigoMfa" style="font-size:15px;line-height:1.5;color:#5E5C55">Abra o app de códigos no celular e digite os 6 números.</label>' +
                '<input id="codigoMfa" inputmode="numeric" autocomplete="one-time-code" maxlength="7" style="width:100%;box-sizing:border-box;padding:16px;border:1px solid #DEDBD0;border-radius:12px;background:#fff;color:#141414;max-width:none;font:600 28px/1.2 inherit;font-family:inherit;letter-spacing:.2em;text-align:center">' +
                '<p role="alert" style="margin:0;font-size:14px;color:#B3362D;min-height:20px"></p>' +
                '<button type="submit" style="padding:15px;border:0;border-radius:12px;background:#141414;color:#fff;font:600 16px inherit;font-family:inherit;cursor:pointer">Confirmar</button>' +
                '<button type="button" style="padding:8px;border:0;background:none;color:#5E5C55;font:400 14px inherit;font-family:inherit;text-decoration:underline;cursor:pointer">Sair</button></form>';
            document.body.appendChild(d);
            const campo = d.querySelector('input'), aviso = d.querySelector('p'), botao = d.querySelector('[type=submit]');
            let ocupado = false;
            async function enviar(e) {
                if (e) e.preventDefault();
                const codigo = campo.value.replace(/\D/g, '');
                if (ocupado) return;
                if (codigo.length !== 6) { aviso.textContent = 'São 6 números.'; return; }
                ocupado = true; botao.textContent = 'Conferindo...'; aviso.textContent = '';
                try {
                    if (await testarCodigo(fatores, codigo)) { d.remove(); ok(); return; }
                    aviso.textContent = 'Esse código não bateu. Espere o próximo e tente de novo.';
                } catch (err) {
                    aviso.textContent = 'Não consegui conferir agora. Espere um minuto e tente de novo.';
                }
                ocupado = false; botao.textContent = 'Confirmar'; campo.value = ''; campo.focus();
            }
            d.querySelector('form').addEventListener('submit', enviar);
            campo.addEventListener('input', () => { aviso.textContent = ''; if (campo.value.replace(/\D/g, '').length === 6) enviar(); });
            d.querySelector('[type=button]').addEventListener('click', logout);
            campo.focus();
        });
    }

    /** Verifica sessão ativa. Retorna { session, user } ou redireciona para login. */
    async function checkAuth() {
        if (!sb) { window.location.href = '/login.html'; return null; }
        try {
            const { data: { session } } = await sb.auth.getSession();
            if (!session) { window.location.href = '/login.html'; return null; }
            await garantirCodigo();
            return { session: (await sb.auth.getSession()).data.session || session, user: session.user };
        } catch (err) {
            window.location.href = '/login.html';
            return null;
        }
    }

    /** Busca role e info do usuário via função SECURITY DEFINER (bypassa RLS). */
    async function getUserInfo() {
        if (!sb) return null;
        const { data, error } = await sb.rpc('get_my_role');
        if (error || !data) return null;
        return Array.isArray(data) ? data[0] : data;
    }

    /** Retorna só o role do usuário. Verifica expiração para alunas. */
    async function getRole() {
        const info = await getUserInfo();
        if (!info || !info.ativo) return null;
        if (info.role === 'aluna' && info.expira_em) {
            if (new Date(info.expira_em) < new Date()) {
                throw new Error('Seu acesso expirou. Entre em contato com a administradora para renovar.');
            }
        }
        return info.role;
    }

    /** Redireciona para o painel correto baseado no role. */
    function redirectByRole(role) {
        if (role === 'admin') window.location.href = '/admin.html';
        else if (role === 'aluna') window.location.href = '/painel.html';
        else if (role === 'equipe') window.location.href = '/triagem.html';
        else window.location.href = '/login.html';
    }

    /** Faz logout e redireciona. */
    async function logout() {
        if (sb) await sb.auth.signOut({ scope: 'local' });
        window.location.href = '/login.html';
    }

    /** Login com email e senha. Retorna { user, role } ou throw Error. */
    async function login(email, password) {
        if (!initSb()) throw new Error('Erro de conexão. Por favor, recarregue a página e tente novamente.');
        const { data, error } = await sb.auth.signInWithPassword({ email, password });
        if (error) {
            if (error.message === 'Invalid login credentials') throw new Error('E-mail ou senha incorretos.');
            throw error;
        }
        await garantirCodigo();
        let role;
        try {
            role = await getRole();
        } catch (expErr) {
            await sb.auth.signOut({ scope: 'local' });
            throw expErr;
        }
        if (!role) {
            await sb.auth.signOut({ scope: 'local' });
            throw new Error('Acesso não autorizado. Entre em contato com a administradora.');
        }
        try { await sb.rpc('track_login'); } catch(e) {}
        return { user: data.user, role };
    }

    window.Auth = {
        sb,
        SUPABASE_URL,
        SUPABASE_ANON_KEY,
        checkAuth,
        getUserInfo,
        getRole,
        redirectByRole,
        logout,
        login,
        garantirCodigo
    };
})();
