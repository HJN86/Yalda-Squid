window.Core = (() => {
    const CFG = window.SQUID_CONFIG || {};
    const ROOT = window.location.pathname.includes('/games/') ? '../' : './';
    const LS_PLAYER_ID = 'sy_player_id_v1';
    const LS_FP_CACHE = 'sy_fp_cache_v1';

    let sb = null;
    if (window.supabase && CFG.SUPABASE_URL && CFG.SUPABASE_URL.startsWith('http')) {
        sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY);
    }

    const pDigits = ['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];
    function toFa(val) {
        return String(val).replace(/\d/g, d => pDigits[d]);
    }

    function isMobileDevice() {
        const ua = navigator.userAgent || '';
        const touchPoints = navigator.maxTouchPoints || 0;
        const hasTouch = touchPoints > 0 || ('ontouchstart' in window);
        const coarse = window.matchMedia ? window.matchMedia('(pointer: coarse)').matches : hasTouch;

        if (/Windows NT|Win32|Win64/i.test(ua)) return false;
        if (/Macintosh|Mac OS X/i.test(ua) && touchPoints <= 1) return false;
        if (/X11|CrOS/i.test(ua) && !/Android/i.test(ua)) return false;
        if (/Linux/i.test(ua) && !/Android/i.test(ua)) return false;

        const mobileUA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua)
            || (/Macintosh/i.test(ua) && touchPoints > 1)
            || (navigator.userAgentData && navigator.userAgentData.mobile === true);

        return Boolean(mobileUA && (hasTouch || coarse));
    }

    const isBlockedDesktop = Boolean(CFG.MOBILE_ONLY && !isMobileDevice());

    function go(page) {
        if (isBlockedDesktop) return;
        window.location.href = ROOT + page;
    }

    function showDesktopBlockOverlay() {
        if (document.getElementById('mobile-only-gate')) return;
        const gate = document.createElement('div');
        gate.id = 'mobile-only-gate';
        gate.style.cssText = `
            position: fixed; inset: 0; z-index: 99999;
            background: radial-gradient(circle at 50% 25%, #2b0817 0%, #07040a 75%);
            display: flex; align-items: center; justify-content: center;
            padding: 20px; text-align: center; direction: rtl;
            font-family: 'Vazirmatn', system-ui, Tahoma, sans-serif; color: #fff5f8;
        `;
        gate.innerHTML = `
            <div style="max-width:410px; background:rgba(18,9,19,0.94); border:1.5px solid #ed1b76; border-radius:26px; padding:28px 22px; box-shadow:0 20px 60px rgba(0,0,0,0.9);">
                <div style="font-size:3.5rem; margin-bottom:10px;">📱🚫</div>
                <h2 style="color:#f5b942; font-size:1.3rem; margin-bottom:10px;">ورود فقط با گوشی موبایل!</h2>
                <p style="font-size:0.9rem; color:#e6d3da; line-height:1.8; margin-bottom:16px;">
                    بازی <strong>اسکویید یلدا</strong> فقط برای صفحه لمسی گوشی طراحی شده است و امکان بازی کردن با کامپیوتر یا لپ‌تاپ وجود ندارد.
                </p>
                <div style="background:rgba(0,168,150,0.14); border:1px dashed #00a896; border-radius:14px; padding:12px; font-size:0.8rem; color:#9bf7ec; line-height:1.75; margin-bottom:18px; text-align:right;">
                    💡 <strong>اگر با گوشی وارد شده‌اید:</strong><br>
                    وارد منوی سه‌نقطه (یا تنظیمات) مرورگر شوید و تیک گزینه <strong>Desktop site (نسخه دسکتاپ)</strong> را خاموش کنید، سپس صفحه را رفرش بزنید.
                </div>
                <button onclick="location.reload()" style="width:100%; padding:12px; border:none; border-radius:14px; background:linear-gradient(135deg,#ed1b76,#9e0b31); color:#fff; font-family:inherit; font-size:0.95rem; font-weight:bold; cursor:pointer;">
                    🔄 بررسی مجدد
                </button>
            </div>
        `;
        document.body.appendChild(gate);
    }

    function initAmbientBg() {
        if (isBlockedDesktop) {
            showDesktopBlockOverlay();
            return;
        }
        if (document.getElementById('bgCanvas')) return;
        const c = document.createElement('canvas');
        c.id = 'bgCanvas';
        const v = document.createElement('div');
        v.className = 'vignette';
        document.body.prepend(v);
        document.body.prepend(c);

        const ctx = c.getContext('2d');
        let W = 0, H = 0;
        const resizeBg = () => { W = c.width = window.innerWidth; H = c.height = window.innerHeight; };
        window.addEventListener('resize', resizeBg);
        resizeBg();

        const pts = Array.from({ length: 50 }, () => {
            const ember = Math.random() < 0.32;
            return {
                x: Math.random() * W, y: Math.random() * H,
                r: Math.random() * 2.3 + 0.8,
                vy: ember ? -(Math.random() * 0.55 + 0.25) : (Math.random() * 0.75 + 0.3),
                vx: (Math.random() - 0.5) * 0.35,
                color: ember ? 'rgba(237, 27, 118, 0.55)' : 'rgba(255, 240, 245, 0.32)'
            };
        });
        function loop() {
            ctx.clearRect(0, 0, W, H);
            for (let p of pts) {
                p.x += p.vx; p.y += p.vy;
                if (p.y > H + 5) { p.y = -5; p.x = Math.random() * W; }
                if (p.y < -5) { p.y = H + 5; p.x = Math.random() * W; }
                if (p.x > W) p.x = 0; if (p.x < 0) p.x = W;
                ctx.fillStyle = p.color;
                ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
            }
            requestAnimationFrame(loop);
        }
        loop();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAmbientBg);
    else initAmbientBg();

    function getBrowserSummary() {
        const ua = navigator.userAgent;
        let os = 'نامشخص';
        if (/Android/i.test(ua)) os = 'Android';
        else if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && (navigator.maxTouchPoints || 0) > 1)) os = 'iOS';
        else if (/Windows/i.test(ua)) os = 'Windows';
        else if (/Mac/i.test(ua)) os = 'Mac';
        else if (/Linux/i.test(ua)) os = 'Linux';

        let br = 'Browser';
        if (/SamsungBrowser/i.test(ua)) br = 'Samsung';
        else if (/Edg/i.test(ua)) br = 'Edge';
        else if (/Chrome/i.test(ua)) br = 'Chrome';
        else if (/Firefox/i.test(ua)) br = 'Firefox';
        else if (/Safari/i.test(ua)) br = 'Safari';
        return `${os} • ${br} • ${screen.width}×${screen.height}`;
    }

    async function getFingerprint() {
        let cached = localStorage.getItem(LS_FP_CACHE);
        if (cached) return cached;

        let canvasSig = '';
        try {
            const c = document.createElement('canvas');
            c.width = 240; c.height = 60;
            const ctx = c.getContext('2d');
            ctx.textBaseline = 'alphabetic';
            const grad = ctx.createLinearGradient(0, 0, 240, 0);
            grad.addColorStop(0, '#ed1b76'); grad.addColorStop(1, '#00a896');
            ctx.fillStyle = grad; ctx.fillRect(10, 8, 120, 18);
            ctx.shadowBlur = 4; ctx.shadowColor = '#f5b942';
            ctx.font = '15px Arial, sans-serif'; ctx.fillStyle = '#ffffff';
            ctx.fillText('SquidYalda1405🍉○△□', 12, 34);
            ctx.beginPath(); ctx.arc(205, 30, 16, 0, Math.PI * 1.6);
            ctx.strokeStyle = '#f5b942'; ctx.lineWidth = 3; ctx.stroke();
            canvasSig = c.toDataURL();
        } catch(e) {}

        let webglSig = '';
        try {
            const glCanvas = document.createElement('canvas');
            const gl = glCanvas.getContext('webgl') || glCanvas.getContext('experimental-webgl');
            if (gl) {
                const dbg = gl.getExtension('WEBGL_debug_renderer_info');
                const vendor = dbg ? gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR);
                const renderer = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
                webglSig = `${vendor || ''}|${renderer || ''}`;
            }
        } catch(e) {}

        const raw = [
            navigator.userAgent || '',
            (navigator.languages && navigator.languages.length ? navigator.languages.join(',') : navigator.language) || '',
            `${screen.width}x${screen.height}x${screen.colorDepth}x${window.devicePixelRatio || 1}`,
            navigator.hardwareConcurrency || 0, navigator.deviceMemory || 0, navigator.maxTouchPoints || 0,
            Intl.DateTimeFormat().resolvedOptions().timeZone || '', webglSig, canvasSig
        ].join('|');

        let hash = '';
        if (window.crypto && crypto.subtle) {
            const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
            hash = Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
        } else {
            let h = 2166136261;
            for (let i = 0; i < raw.length; i++) { h ^= raw.charCodeAt(i); h = Math.imul(h, 16777619); }
            hash = 'fp_' + (h >>> 0).toString(16);
        }
        localStorage.setItem(LS_FP_CACHE, hash);
        return hash;
    }

    function checkConfigReady() {
        if (isBlockedDesktop) return false;
        if (!sb) { alert('تنظیمات Supabase در فایل js/config.js هنوز وارد نشده است!'); return false; }
        return true;
    }

    async function fetchState() {
        if (!checkConfigReady()) return null;
        const fp = await getFingerprint();
        const pid = localStorage.getItem(LS_PLAYER_ID) || null;
        const { data, error } = await sb.rpc('get_event_status', { p_player_id: pid, p_fingerprint: fp });
        if (error) { console.error(error); return null; }
        if (data && data.player) localStorage.setItem(LS_PLAYER_ID, data.player.id);
        return data;
    }

    async function registerPlayer(username) {
        if (!checkConfigReady()) return { ok: false, error: 'دسترسی مجاز نیست' };
        const fp = await getFingerprint();
        const { data, error } = await sb.rpc('register_player', {
            p_username: username, p_fingerprint: fp, p_browser_info: getBrowserSummary()
        });
        if (error) return { ok: false, error: 'خطا در ارتباط با سرور' };
        if (data.player) localStorage.setItem(LS_PLAYER_ID, data.player.id);
        return data;
    }

    async function burnChance(day) {
        if (isBlockedDesktop) return { ok: false, error: 'فقط با موبایل مجاز است' };
        const fp = await getFingerprint();
        const pid = localStorage.getItem(LS_PLAYER_ID);
        const { data, error } = await sb.rpc('burn_chance', { p_player_id: pid, p_fingerprint: fp, p_day: day });
        if (error) return { ok: false, error: 'خطا در سرور' };
        if (data.ok) {
            sessionStorage.setItem('sy_authorized_day', String(day));
            localStorage.setItem(`sy_entered_day_${day}`, '1');
        }
        return data;
    }

    async function saveFinalScore(score) {
        if (isBlockedDesktop || !sb) return;
        const fp = await getFingerprint();
        const pid = localStorage.getItem(LS_PLAYER_ID);
        if (!pid) return;
        await sb.rpc('save_final_score', { p_player_id: pid, p_fingerprint: fp, p_score: score });
    }

    async function finishGame(day, won, score = 0) {
        if (isBlockedDesktop) return { ok: false, error: 'فقط با موبایل مجاز است' };
        const fp = await getFingerprint();
        const pid = localStorage.getItem(LS_PLAYER_ID);
        sessionStorage.removeItem('sy_authorized_day');
        const { data, error } = await sb.rpc('finish_game', {
            p_player_id: pid, p_fingerprint: fp, p_day: day, p_won: won, p_score: score
        });
        if (error) {
            console.error('finish_game error:', error);
            return { ok: false, error: error.message };
        }
        return data || { ok: false, error: 'پاسخی از سرور دریافت نشد' };
    }

    async function getFinaleBoard() {
        if (!checkConfigReady()) return { error: 'دیتابیس آماده نیست' };
        const fp = await getFingerprint();
        const pid = localStorage.getItem(LS_PLAYER_ID) || null;
        const { data, error } = await sb.rpc('get_finale_board', { p_player_id: pid, p_fingerprint: fp });
        if (error) {
            console.error('get_finale_board error:', error);
            return { error: error.message };
        }
        return data;
    }

    async function setVisibility(show) {
        const fp = await getFingerprint();
        const pid = localStorage.getItem(LS_PLAYER_ID);
        await sb.rpc('set_leaderboard_visibility', { p_player_id: pid, p_fingerprint: fp, p_show: show });
    }

    function shouldShowCountdownOnly(state) {
        if (state.results_ready) return true;
        const p = state.player;
        if (!p) return false;
        const d = state.active_day;
        if (d <= 0) return true;
        if (d < 4 && p.has_final_key) return true;
        if (d === 4 && !p.has_final_key) return true;
        return p[`day${d}_status`] !== 'none';
    }

    function getCountdownTarget(state) {
        const p = state.player;
        if (p && p.has_final_key && state.active_day > 0 && state.active_day < 4) return state.schedule.day4_start;
        return state.next_open;
    }

    function startServerCountdown(containerEl, serverNowIso, targetIso, onZero) {
        if (!targetIso) {
            containerEl.innerHTML = '<div style="color:var(--gold);padding:10px;">رویداد به پایان رسیده است.</div>';
            return;
        }
        const offset = new Date(serverNowIso).getTime() - Date.now();
        const targetMs = new Date(targetIso).getTime();
        function tick() {
            const nowServer = Date.now() + offset;
            let diff = Math.max(0, Math.floor((targetMs - nowServer) / 1000));
            const days = Math.floor(diff / 86400); diff %= 86400;
            const hrs = Math.floor(diff / 3600); diff %= 3600;
            const mins = Math.floor(diff / 60);
            const secs = diff % 60;
            containerEl.innerHTML = `
                <div class="cd-box"><strong>${toFa(String(days).padStart(2, '0'))}</strong><span>روز</span></div>
                <div class="cd-box"><strong>${toFa(String(hrs).padStart(2, '0'))}</strong><span>ساعت</span></div>
                <div class="cd-box"><strong>${toFa(String(mins).padStart(2, '0'))}</strong><span>دقیقه</span></div>
                <div class="cd-box"><strong>${toFa(String(secs).padStart(2, '0'))}</strong><span>ثانیه</span></div>
            `;
            if (targetMs - nowServer <= 0) {
                clearInterval(timer);
                if (onZero) setTimeout(onZero, 1500);
            }
        }
        tick();
        const timer = setInterval(tick, 1000);
    }

    function renderWinners(listEl, winners) {
        if (!winners || winners.length === 0) {
            listEl.innerHTML = '<span style="color:var(--muted);font-size:0.82rem;">هنوز کسی کلید فینال را به دست نیاورده است.</span>';
            return;
        }
        listEl.innerHTML = winners.map(w =>
            `<div class="winner-chip">🔑 ${w.username} <small style="opacity:0.7">(#${toFa(String(w.player_number).padStart(3,'0'))})</small></div>`
        ).join('');
    }

    function initChannelBubble() {
        if (isBlockedDesktop) return;
        const a = document.createElement('a');
        a.href = CFG.CHANNEL_URL; a.target = '_blank'; a.rel = 'noopener'; a.className = 'channel-fab';
        a.innerHTML = `
            <div class="channel-avatar-wrap">
                <img src="${ROOT + CFG.CHANNEL_IMAGE}" alt="کانال" onerror="this.style.display='none'; this.parentElement.innerHTML='📢';">
            </div>
            <div class="channel-label">ما را دنبال کنید ✨</div>
        `;
        document.body.appendChild(a);
        setTimeout(() => { a.classList.add('ringing'); playSound(880, 'sine', 0.15, 0.04); }, 2800);
    }

    let audioCtx = null;
    function playSound(freq = 520, type = 'sine', dur = 0.15, vol = 0.06) {
        try {
            if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            if (audioCtx.state === 'suspended') audioCtx.resume();
            const o = audioCtx.createOscillator(), g = audioCtx.createGain();
            o.type = type; o.frequency.setValueAtTime(freq, audioCtx.currentTime);
            g.gain.setValueAtTime(vol, audioCtx.currentTime);
            g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
            o.connect(g); g.connect(audioCtx.destination);
            o.start(); o.stop(audioCtx.currentTime + dur);
        } catch(e) {}
    }

    function playSquidChime() {
        try {
            if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            if (audioCtx.state === 'suspended') audioCtx.resume();
            const now = audioCtx.currentTime;
            [329.63, 329.63, 349.23, 329.63].forEach((freq, idx) => {
                const o = audioCtx.createOscillator(), g = audioCtx.createGain();
                o.type = 'triangle'; o.frequency.setValueAtTime(freq, now + idx * 0.16);
                g.gain.setValueAtTime(0.08, now + idx * 0.16);
                g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.16 + 0.25);
                o.connect(g); g.connect(audioCtx.destination);
                o.start(now + idx * 0.16); o.stop(now + idx * 0.16 + 0.26);
            });
        } catch(e) {}
    }

    return {
        toFa, go, fetchState, registerPlayer, burnChance, saveFinalScore, finishGame, getFinaleBoard,
        setVisibility, shouldShowCountdownOnly, getCountdownTarget,
        startServerCountdown, renderWinners, initChannelBubble, playSound, playSquidChime
    };
})();
