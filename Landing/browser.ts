
(function () {
    "use strict";

    const AVATARS = {
        maya: "https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160",
        daniel: "https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160",
        hana: "https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab",
        claire: "https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160",
        tomas: "https://api.dicebear.com/11.x/notionists/svg?seed=TomasLind&backgroundColor=c5b29e",
        nina: "https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200",
    };

    const TRACKS = [
        {
            title: "Forgive Me",
            artist: "Eva & Manu",
            url: "https://archive.org/download/jamendo-092817/01.mp3",
            cover: "https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=200&h=200&q=80",
        },
        {
            title: "Forever Blue",
            artist: "Fabrizio Paterlini & March Rosetta",
            url: "https://archive.org/download/TheBestCreativeCommonsMusicMoments2010/fabrizio_paterlini_and_march_rosetta_-_forever_blue.mp3",
            cover: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=200&h=200&q=80",
        },
        {
            title: "Pop",
            artist: "Pisu",
            url: "https://archive.org/download/TheBestCreativeCommonsMusicMoments2010/pisu_-_pop.mp3",
            cover: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=200&h=200&q=80",
        },
    ];

    const PRESETS = [
        { id: "espresso", label: "Espresso", mode: "dark", bg: "#0e0b09" },
        { id: "oled", label: "OLED Black", mode: "dark", bg: "#000000" },
        { id: "graphite", label: "Graphite", mode: "dark", bg: "#0a0b0e" },
        { id: "pine", label: "Pine", mode: "dark", bg: "#080e0c" },
        { id: "white", label: "Pure White", mode: "light", bg: "#f2f2f4" },
        { id: "cream", label: "Cream", mode: "light", bg: "#ebe4d8" },
        { id: "porcelain", label: "Porcelain", mode: "light", bg: "#e6ebf2" },
        { id: "sage", label: "Sage", mode: "light", bg: "#e2e9e4" },
        { id: "solar", label: "Solar", mode: "dark", bg: "#0c0603" },
        { id: "cyber", label: "Cyberpunk", mode: "dark", bg: "#05030e" },
        { id: "biolum", label: "Biolum", mode: "dark", bg: "#030a0f" },
        { id: "crimson", label: "Crimson", mode: "dark", bg: "#0c0507" },
        { id: "sakura", label: "Sakura", mode: "dark", bg: "#0d0811" },
        { id: "citrus", label: "Citrus", mode: "light", bg: "#f0ead8" },
    ];
    const EXTRA_THREADS = {
        "t-1494": {
            num: "#1494",
            title: "Keeping sidebar focus transitions locked to 120Hz",
            meta: "3 replies · 1.8k views · Updated 28m ago",
            solved: false,
            op: {
                name: "Daniel Okafor",
                handle: "@dokafor",
                avatar: AVATARS.daniel,
                time: "Dec 20 · 09:40 AM",
                votes: 92,
                paragraphs: [
                    "Transitioning `grid-template-columns` forces the browser to reflow every line of prose on every animation frame during a sidebar toggle.",
                    "Keeping the reading pane full-bleed and gliding the column with `transform: translate3d()` keeps frame times well under 2ms.",
                ],
            },
            replies: [
                { name: "Maya Lin", handle: "@mayalin", avatar: AVATARS.maya, time: "10:02 AM", votes: 31, text: "Pairing it with `ResizeObserver` keeps the reading column dead-center at every screen width." },
                { name: "Tomas Lind", handle: "@tlind", avatar: AVATARS.tomas, illus: true, time: "10:15 AM", votes: 18, text: "Zero jitter on integrated laptop GPUs now." },
                { name: "Claire Moreau", handle: "@cmoreau", avatar: AVATARS.claire, time: "10:34 AM", votes: 12, text: "And using `padding-left` inside the top toolbar keeps badges from ever clipping off the edge." },
            ],
        },
        "t-1491": {
            num: "#1491",
            title: "Clean hanging reply trees without opaque patch boxes",
            meta: "2 replies · 940 views · Updated 1h ago",
            solved: true,
            op: {
                name: "Tomas Lind",
                handle: "@tlind",
                avatar: AVATARS.tomas,
                illus: true,
                time: "Dec 20 · 08:50 AM",
                votes: 74,
                paragraphs: [
                    "Drawing a single full-height trunk line and covering the bottom tail with an opaque patch box breaks whenever themes change opacity. Letting each non-last sibling draw its own tangent rail fixes it cleanly.",
                ],
                codeFile: "thread-lines.css",
                code: ".comment-children > .comment-node {\n  &:first-child > .branch-elbow { top: -18px; height: 35px; }\n  &:not(:last-child) > .sibling-trunk { top: 5px; bottom: -18px; }\n  &:last-child > .sibling-trunk { display: none; }\n}",
            },
            replies: [
                { name: "Hana Sato", handle: "@hsato", avatar: AVATARS.hana, illus: true, time: "09:12 AM", votes: 29, solved: true, text: "Starting the sibling trunk at `top: 5px` hits the curve tangent with zero alpha doubling." },
                { name: "Daniel Okafor", handle: "@dokafor", avatar: AVATARS.daniel, time: "09:28 AM", votes: 14, text: "And `:last-child` handles live inline replies automatically with zero extra JS." },
            ],
        },
        "t-1488": {
            num: "#1488",
            title: "Matching code-well polarity inside light themes",
            meta: "2 replies · 1.2k views · Updated 3h ago",
            solved: false,
            op: {
                name: "Hana Sato",
                handle: "@hsato",
                avatar: AVATARS.hana,
                illus: true,
                time: "Dec 19 · 11:20 PM",
                votes: 63,
                paragraphs: [
                    "Leaving dark code blocks inside Pure White or Cream paper themes punches heavy black rectangles right through your reading rhythm.",
                    "Swapping `--code-bg`, `--code-bar`, and syntax token tokens per theme ties every snippet seamlessly into the surrounding page.",
                ],
            },
            replies: [
                { name: "Claire Moreau", handle: "@cmoreau", avatar: AVATARS.claire, time: "11:44 PM", votes: 21, text: "Pure White with `#f5f5f7` code wells reads like a clean print manual." },
                { name: "Maya Lin", handle: "@mayalin", avatar: AVATARS.maya, time: "12:05 AM", votes: 17, text: "Huge polish win across all four light themes." },
            ],
        },
        "t-1483": {
            num: "#1483",
            title: "Testing ivory and pure white contrast on matte monitors",
            meta: "2 replies · 810 views · Updated 6h ago",
            solved: true,
            op: {
                name: "Claire Moreau",
                handle: "@cmoreau",
                avatar: AVATARS.claire,
                time: "Dec 19 · 07:10 PM",
                votes: 55,
                paragraphs: [
                    "Warm light themes turn muddy on matte office panels if muted text creeps too light. Keeping secondary and muted inks disciplined keeps every level crisp even at lower brightness.",
                ],
            },
            replies: [
                { name: "Maya Lin", handle: "@mayalin", avatar: AVATARS.maya, time: "07:42 PM", votes: 24, solved: true, text: "Confirmed — separating the outer tray by a clear value step keeps Cream feeling crisp instead of washed out." },
                { name: "Tomas Lind", handle: "@tlind", avatar: AVATARS.tomas, illus: true, time: "08:05 PM", votes: 9, text: "Daytime readability jumped immediately." },
            ],
        },
    };

    const escapeHtml = (s) =>
        String(s).replace(/[&<>"']/g, (ch) =>
            ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch])
        );

    const CSS_TOKEN_RE = /(@[a-z-]+)|(--[a-z0-9-]+|[a-z-]+(?=\s*:))|\b(calc|var|none|auto|grid|rgba)\b/gi;

    function highlightCss(codeEl) {
        if (!codeEl || codeEl.dataset.hl === "true") return;
        codeEl.dataset.hl = "true";
        const src = codeEl.textContent || "";
        let out = "";
        let last = 0;
        CSS_TOKEN_RE.lastIndex = 0;
        let m;
        while ((m = CSS_TOKEN_RE.exec(src)) !== null) {
            out += escapeHtml(src.slice(last, m.index));
            if (m[1]) out += `<span class="tk-at">${escapeHtml(m[1])}</span>`;
            else if (m[2]) out += `<span class="tk-prop">${escapeHtml(m[2])}</span>`;
            else if (m[3]) out += `<span class="tk-val">${escapeHtml(m[3])}</span>`;
            last = CSS_TOKEN_RE.lastIndex;
        }
        out += escapeHtml(src.slice(last));
        codeEl.innerHTML = out;
    }

    function renderMd(raw) {
        const out = [];
        for (const line of escapeHtml(raw).split(/\r?\n/)) {
            const t = line.trim();
            if (!t) continue;
            const html = t
                .replace(/`([^`]+)`/g, "<code>$1</code>")
                .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
                .replace(/\*([^*]+)\*/g, "<em>$1</em>");
            out.push(t.startsWith("&gt; ") ? `<blockquote>${html.slice(5)}</blockquote>` : `<p>${html}</p>`);
        }
        return out.join("") || `<p><em>Nothing to preview yet.</em></p>`;
    }

    const fmtSec = (s) => {
        if (!Number.isFinite(s) || s < 0) return "--:--";
        const t = Math.floor(s);
        return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
    };

    function relLum([r, g, b]) {
        const chan = [r, g, b].map((v) => {
            const s = v / 255;
            return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * chan[0] + 0.7152 * chan[1] + 0.0722 * chan[2];
    }

    function computeContrast(c1, c2) {
        const canvas = document.createElement("canvas");
        canvas.width = 1;
        canvas.height = 1;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) return 14;
        const parse = (c) => {
            ctx.clearRect(0, 0, 1, 1);
            ctx.fillStyle = c;
            ctx.fillRect(0, 0, 1, 1);
            const d = ctx.getImageData(0, 0, 1, 1).data;
            return [d[0], d[1], d[2]];
        };
        const l1 = relLum(parse(c1));
        const l2 = relLum(parse(c2));
        return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    }

    const MINUS_PLUS_SVG = `<span class="spine-pill" aria-hidden="true"><svg class="ic-minus" width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2.5 6h7"/></svg><svg class="ic-plus" width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 2.5v7M2.5 6h7"/></svg></span>`;

    function initForumApp() {
        const root = document.querySelector(".app-shell");
        if (!root || root.dataset.wired === "true") return;
        root.dataset.wired = "true";

        const unifiedWin = root.querySelector("#unified-window");
        const listPane = root.querySelector("#list-pane");
        const paneBar = root.querySelector("#pane-bar");
        const drawerScrim = root.querySelector("#drawer-scrim");
        const queueGlider = root.querySelector("#queue-glider");
        const listTabsEl = root.querySelector("#list-tabs");
        const tabGlider = root.querySelector("#tab-glider");
        const readingColumn = root.querySelector("#reading-column");
        const threadScroll = root.querySelector("#thread-scroll");
        const threadHead = root.querySelector("#thread-head");
        const readProgress = root.querySelector("#read-progress");
        const paneCrumb = root.querySelector("#pane-crumb");
        const paneLiveTitle = root.querySelector("#pane-live-title");
        const paneStatus = root.querySelector("#pane-status");
        const jumpSolBtn = root.querySelector("#jump-solution-btn");
        const zenBtn = root.querySelector("#zen-btn");
        const bookmarkBtn = root.querySelector("#bookmark-btn");
        const titleEl = root.querySelector("#thread-title");
        const metaEl = root.querySelector("#thread-meta");
        const opEl = root.querySelector("#thread-op");
        const repliesContainer = root.querySelector("#replies-container");
        const repliesLabel = root.querySelector("#replies-label");
        const replyInput = root.querySelector("#reply-input");
        const replyPreview = root.querySelector("#reply-preview");
        const themePopover = root.querySelector("#theme-popover");
        const themeTrigger = root.querySelector("#theme-trigger");
        const glowToggle = root.querySelector("#glow-toggle");
        const contrastChip = root.querySelector("#contrast-chip");
        const trackPopover = root.querySelector("#track-popover");
        const trackTrigger = root.querySelector("#track-trigger");
        const toastEl = root.querySelector("#toast");

        let activeThreadId = "t-1496";
        let listFilter = "all";
        let searchTerm = "";
        let allCollapsed = false;
        let maxScroll = 1;
        let toastTimer = null;
        let activeInlineComposer = null;
        let threadSeq = 1497;

        let savedSet = new Set(["t-1496", "t-1488"]);
        try {
            const storedSaved = JSON.parse(localStorage.getItem("tempo_saved_v3") || "null");
            if (Array.isArray(storedSaved)) savedSet = new Set(storedSaved);
        } catch (_) { }
        const persistSaved = () => {
            try { localStorage.setItem("tempo_saved_v3", JSON.stringify([...savedSet])); } catch (_) { }
        };

        root.querySelectorAll("pre code").forEach(highlightCss);

        function toast(msg) {
            if (!toastEl) return;
            toastEl.textContent = msg;
            toastEl.dataset.open = "true";
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => delete toastEl.dataset.open, 1700);
        }

        function updateContrastReadout() {
            if (!contrastChip) return;
            const cs = getComputedStyle(root);
            const ratio = computeContrast(cs.getPropertyValue("--ink").trim(), cs.getPropertyValue("--panel-solid").trim());
            const grade = ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : "AA-Lg";
            contrastChip.textContent = `${grade} · ${ratio.toFixed(1)}:1`;
        }

        function applyTheme(presetId, silent) {
            const meta = PRESETS.find((p) => p.id === presetId) || PRESETS[0];
            root.dataset.preset = meta.id;
            root.dataset.theme = meta.mode;
            document.documentElement.style.backgroundColor = meta.bg;
            document.body.style.backgroundColor = meta.bg;

            root.querySelectorAll("[data-pick-preset]").forEach((b) => {
                if (b.dataset.pickPreset === meta.id) b.dataset.active = "true";
                else delete b.dataset.active;
            });

            try { localStorage.setItem("tempo_preset_v3", meta.id); } catch (_) { }
            requestAnimationFrame(updateContrastReadout);
            if (!silent) toast(meta.label);
        }

        function applyGlow(on) {
            const enabled = Boolean(on);
            root.dataset.glow = String(enabled);
            if (glowToggle) glowToggle.checked = enabled;
            try { localStorage.setItem("tempo_glow_v3", String(enabled)); } catch (_) { }
        }

        try {
            const savedPreset = localStorage.getItem("tempo_preset_v3");
            applyTheme(savedPreset || "espresso", true);
            const savedGlow = localStorage.getItem("tempo_glow_v3");
            if (savedGlow !== null) applyGlow(savedGlow === "true");
        } catch (_) {
            applyTheme("espresso", true);
        }

        function toggleThemePopover() {
            closeTrackPopover();
            const willOpen = themePopover.hidden;
            themePopover.hidden = !willOpen;
            themeTrigger.setAttribute("aria-expanded", String(willOpen));
            if (willOpen) updateContrastReadout();
        }

        function closeThemePopover() {
            themePopover.hidden = true;
            themeTrigger.setAttribute("aria-expanded", "false");
        }

        themeTrigger?.addEventListener("click", (e) => { e.stopPropagation(); toggleThemePopover(); });
        themePopover?.addEventListener("click", (e) => e.stopPropagation());
        root.querySelectorAll("[data-pick-preset]").forEach((b) => {
            b.addEventListener("click", () => applyTheme(b.dataset.pickPreset));
        });
        glowToggle?.addEventListener("change", () => applyGlow(glowToggle.checked));

        function refreshGeometry() {
            if (unifiedWin && window.innerWidth > 1080) {
                const winW = unifiedWin.clientWidth;
                const listW = 288;
                const colW = Math.min(710, Math.max(460, winW - listW - 56));
                const safeShift = Math.round(listW + (winW - listW) / 2 - winW / 2);
                root.style.setProperty("--col-shift", `${safeShift}px`);
                if (readingColumn) readingColumn.style.maxWidth = `${colW}px`;
            } else {
                root.style.setProperty("--col-shift", "0px");
                if (readingColumn) readingColumn.style.maxWidth = "";
            }

            if (threadScroll) maxScroll = Math.max(1, threadScroll.scrollHeight - threadScroll.clientHeight);
            moveQueueGlider();
            moveTabGlider();
            updateScrollUI();
        }

        const ro = new ResizeObserver(refreshGeometry);
        if (unifiedWin) ro.observe(unifiedWin);
        if (readingColumn) ro.observe(readingColumn);
        window.addEventListener("resize", refreshGeometry, { passive: true });

        function moveQueueGlider() {
            if (!queueGlider) return;
            const activeRow = root.querySelector(`.queue-row[data-thread-id="${activeThreadId}"]`);
            if (!activeRow || activeRow.hidden) { queueGlider.style.opacity = "0"; return; }
            queueGlider.style.opacity = "1";
            queueGlider.style.transform = `translate3d(0, ${activeRow.offsetTop}px, 0)`;
            queueGlider.style.height = `${activeRow.offsetHeight}px`;
        }

        function moveTabGlider() {
            if (!tabGlider || !listTabsEl) return;
            const activeTab = listTabsEl.querySelector('.lt-btn[data-active="true"]');
            if (!activeTab) return;
            tabGlider.style.width = `${activeTab.offsetWidth}px`;
            tabGlider.style.transform = `translate3d(${activeTab.offsetLeft - 3}px, 0, 0)`;
        }

        function toggleZen(force) {
            const next = typeof force === "boolean" ? force : root.dataset.zen !== "true";
            root.dataset.zen = String(next);
            zenBtn?.setAttribute("aria-pressed", String(next));
            toast(next ? "Focus mode on (F to exit)" : "Focus mode off");
        }
        zenBtn?.addEventListener("click", () => toggleZen());

        let scrollRaf = null;
        function updateScrollUI() {
            if (!threadScroll || !readProgress) return;
            const ratio = maxScroll > 1 ? Math.min(1, Math.max(0, threadScroll.scrollTop / maxScroll)) : 0;
            readProgress.style.transform = `scaleX(${ratio})`;
            readProgress.style.opacity = threadScroll.scrollTop > 20 && maxScroll > 80 ? "0.55" : "0";
        }

        threadScroll?.addEventListener("scroll", () => {
            if (scrollRaf) return;
            scrollRaf = requestAnimationFrame(() => { scrollRaf = null; updateScrollUI(); });
        }, { passive: true });

        if (threadHead && threadScroll && "IntersectionObserver" in window) {
            new IntersectionObserver(
                ([entry]) => { if (paneBar) paneBar.dataset.scrolled = entry.isIntersecting ? "false" : "true"; },
                { root: threadScroll, threshold: 0.1 }
            ).observe(threadHead);
        }

        const audio = new Audio();
        audio.preload = "none";
        audio.volume = 0.8;

        let trackIdx = 0;
        let seeking = false;
        const playBtn = root.querySelector("#audio-play");
        const prevBtn = root.querySelector("#audio-prev");
        const nextBtn = root.querySelector("#audio-next");
        const muteBtn = root.querySelector("#audio-mute");
        const seekWrap = root.querySelector("#seek-wrap");
        const seekEl = root.querySelector("#audio-seek");
        const seekFill = root.querySelector("#audio-seek-fill");
        const seekTip = root.querySelector("#seek-tip");
        const volEl = root.querySelector("#audio-vol");
        const volFill = root.querySelector("#audio-vol-fill");
        const curEl = root.querySelector("#audio-time-cur");
        const durEl = root.querySelector("#audio-time-dur");
        const trackTitleEl = root.querySelector("#audio-title");
        const trackArtistEl = root.querySelector("#audio-artist");
        const trackCoverEl = root.querySelector("#audio-cover");
        const trackListEl = root.querySelector("#track-list");

        function renderTrackMenu() {
            if (!trackListEl) return;
            trackListEl.innerHTML = "";
            TRACKS.forEach((t, i) => {
                const b = document.createElement("button");
                b.type = "button";
                b.className = "tr-item";
                if (i === trackIdx) b.dataset.active = "true";
                b.innerHTML = `<img src="${t.cover}" alt="" /><div><strong>${escapeHtml(t.title)}</strong><span>${escapeHtml(t.artist)}</span></div>`;
                b.addEventListener("click", () => { loadTrack(i, true); closeTrackPopover(); });
                trackListEl.appendChild(b);
            });
        }

        function loadTrack(idx, autoPlay) {
            trackIdx = (idx + TRACKS.length) % TRACKS.length;
            const t = TRACKS[trackIdx];
            audio.src = t.url;
            if (trackTitleEl) trackTitleEl.textContent = t.title;
            if (trackArtistEl) trackArtistEl.textContent = t.artist;
            if (trackCoverEl) trackCoverEl.src = t.cover;
            if (curEl) curEl.textContent = "0:00";
            if (durEl) durEl.textContent = "--:--";
            if (seekEl) seekEl.value = "0";
            if (seekFill) seekFill.style.width = "0%";
            renderTrackMenu();
            if (autoPlay) {
                audio.play().catch(() => {
                    root.dataset.playing = "false";
                    toast("Stream blocked — check network");
                });
            }
        }

        function togglePlay() {
            if (!audio.src) { loadTrack(trackIdx, true); return; }
            if (audio.paused) audio.play().catch(() => { });
            else audio.pause();
        }

        audio.addEventListener("playing", () => { root.dataset.playing = "true"; });
        audio.addEventListener("pause", () => { root.dataset.playing = "false"; });
        audio.addEventListener("loadedmetadata", () => { if (durEl) durEl.textContent = fmtSec(audio.duration); });
        audio.addEventListener("timeupdate", () => {
            if (seeking || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
            const pct = (audio.currentTime / audio.duration) * 100;
            if (seekFill) seekFill.style.width = `${pct}%`;
            if (seekEl) seekEl.value = String(Math.round(pct * 10));
            if (curEl) curEl.textContent = fmtSec(audio.currentTime);
        });
        audio.addEventListener("ended", () => loadTrack(trackIdx + 1, true));
        audio.addEventListener("error", () => { root.dataset.playing = "false"; });

        playBtn?.addEventListener("click", togglePlay);
        prevBtn?.addEventListener("click", () => { if (audio.currentTime > 3) audio.currentTime = 0; else loadTrack(trackIdx - 1, true); });
        nextBtn?.addEventListener("click", () => loadTrack(trackIdx + 1, true));
        muteBtn?.addEventListener("click", () => {
            audio.muted = !audio.muted;
            muteBtn.setAttribute("aria-pressed", String(audio.muted));
            if (volFill) volFill.style.width = `${audio.muted ? 0 : audio.volume * 100}%`;
        });

        volEl?.addEventListener("input", () => {
            const v = Number(volEl.value) / 100;
            audio.volume = v;
            audio.muted = v === 0;
            if (muteBtn) muteBtn.setAttribute("aria-pressed", String(audio.muted));
            if (volFill) volFill.style.width = `${v * 100}%`;
        });

        seekEl?.addEventListener("input", () => {
            seeking = true;
            const pct = Number(seekEl.value) / 1000;
            if (seekFill) seekFill.style.width = `${pct * 100}%`;
            if (curEl && Number.isFinite(audio.duration)) curEl.textContent = fmtSec(pct * audio.duration);
        });
        seekEl?.addEventListener("change", () => {
            if (Number.isFinite(audio.duration)) audio.currentTime = (Number(seekEl.value) / 1000) * audio.duration;
            seeking = false;
        });
        seekWrap?.addEventListener("pointermove", (e) => {
            if (!seekTip || !Number.isFinite(audio.duration)) return;
            const r = seekWrap.getBoundingClientRect();
            const pct = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
            seekTip.hidden = false;
            seekTip.style.left = `${pct * 100}%`;
            seekTip.textContent = fmtSec(pct * audio.duration);
        });
        seekWrap?.addEventListener("pointerleave", () => { if (seekTip) seekTip.hidden = true; });

        function toggleTrackPopover() {
            closeThemePopover();
            const open = trackPopover.hidden;
            trackPopover.hidden = !open;
            trackTrigger.setAttribute("aria-expanded", String(open));
            if (open) renderTrackMenu();
        }
        function closeTrackPopover() {
            trackPopover.hidden = true;
            trackTrigger.setAttribute("aria-expanded", "false");
        }
        trackTrigger?.addEventListener("click", (e) => { e.stopPropagation(); toggleTrackPopover(); });
        trackPopover?.addEventListener("click", (e) => e.stopPropagation());
        document.addEventListener("click", () => {
            if (!themePopover.hidden) closeThemePopover();
            if (!trackPopover.hidden) closeTrackPopover();
        });

        function refreshReplyCounts() {
            const total = repliesContainer.querySelectorAll(".comment-node").length;
            if (repliesLabel) repliesLabel.textContent = `${total} ${total === 1 ? "reply" : "replies"}`;
            const rowBadge = root.querySelector(`[data-reply-count="${activeThreadId}"]`);
            if (rowBadge) rowBadge.textContent = `${total}`;

            repliesContainer.querySelectorAll(".comment-node.has-children").forEach((node) => {
                const descendants = node.querySelectorAll(".comment-children .comment-node").length;
                const word = descendants === 1 ? "reply" : "replies";
                const inlineBtn = node.querySelector(":scope > .comment-row .collapse-inline");
                const stubTxt = node.querySelector(":scope > .comment-row .stub-text");
                if (inlineBtn) inlineBtn.textContent = `Hide ${descendants} ${word}`;
                if (stubTxt) stubTxt.textContent = `Show ${descendants} ${word}`;
            });
        }

        function buildChildHtml(authorName, handle, avatar, text) {
            return `<article class="comment-node is-child" data-collapsed="false"><button type="button" class="branch-elbow" data-action="toggle-collapse" aria-label="Collapse parent branch"></button><button type="button" class="sibling-trunk" data-action="toggle-collapse" aria-label="Collapse parent branch"></button><div class="comment-row"><div class="comment-gutter"><img src="${avatar}" alt="${escapeHtml(authorName)}" class="avatar sm" /></div><div class="comment-body"><div class="post-byline"><strong>${escapeHtml(authorName)}</strong><span class="handle">${escapeHtml(handle)}</span><time>Just now</time></div><div class="post-prose">${renderMd(text)}</div><div class="post-actions"><button type="button" class="vote-btn" data-action="upvote" aria-pressed="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg><span>1</span></button><button type="button" class="plain-act" data-action="inline-reply">Reply</button></div></div></div></article>`;
        }

        function promoteToBranch(parentNode) {
            if (parentNode.classList.contains("has-children")) {
                return parentNode.querySelector(":scope > .children-collapse > .children-clip > .comment-children");
            }
            parentNode.classList.add("has-children");
            parentNode.dataset.collapsed = "false";

            const gutter = parentNode.querySelector(":scope > .comment-row > .comment-gutter");
            if (gutter && !gutter.querySelector(".spine-btn")) {
                const spine = document.createElement("button");
                spine.type = "button";
                spine.className = "spine-btn";
                spine.dataset.action = "toggle-collapse";
                spine.setAttribute("aria-label", "Toggle replies");
                spine.title = "Click line to fold";
                spine.innerHTML = `${MINUS_PLUS_SVG}<span class="spine-segment" aria-hidden="true"></span>`;
                gutter.appendChild(spine);
            }

            const actions = parentNode.querySelector(":scope > .comment-row > .comment-body > .post-actions");
            if (actions && !actions.querySelector(".collapse-inline")) {
                const hideBtn = document.createElement("button");
                hideBtn.type = "button";
                hideBtn.className = "collapse-inline";
                hideBtn.dataset.action = "toggle-collapse";
                hideBtn.textContent = "Hide 1 reply";
                actions.appendChild(hideBtn);
            }

            const body = parentNode.querySelector(":scope > .comment-row > .comment-body");
            if (body && !body.querySelector(".collapsed-stub")) {
                const stub = document.createElement("button");
                stub.type = "button";
                stub.className = "collapsed-stub";
                stub.dataset.action = "toggle-collapse";
                stub.innerHTML = `<span class="stub-icon" aria-hidden="true">+</span><span class="stub-text">Show 1 reply</span>`;
                body.appendChild(stub);
            }

            const wrap = document.createElement("div");
            wrap.className = "children-collapse";
            wrap.innerHTML = `<div class="children-clip"><div class="comment-children"></div></div>`;
            parentNode.appendChild(wrap);
            return wrap.querySelector(".comment-children");
        }

        function closeInlineComposer() {
            if (activeInlineComposer) { activeInlineComposer.remove(); activeInlineComposer = null; }
        }

        function openInlineComposer(targetNode) {
            closeInlineComposer();
            const body = targetNode.querySelector(":scope > .comment-row > .comment-body");
            if (!body) return;
            const authorName = body.querySelector(".post-byline strong")?.textContent || "reply";

            const box = document.createElement("div");
            box.className = "inline-composer";
            box.innerHTML = `<textarea placeholder="Reply to ${escapeHtml(authorName)}…" aria-label="Inline reply"></textarea><div class="ic-foot"><span class="ic-hint">Ctrl/Cmd + Enter · Esc</span><div class="ic-btns"><button type="button" class="ic-cancel">Cancel</button><button type="button" class="ic-submit">Reply</button></div></div>`;

            const actions = body.querySelector(":scope > .post-actions");
            if (actions) actions.after(box);
            else body.appendChild(box);
            activeInlineComposer = box;
            const ta = box.querySelector("textarea");
            ta.focus();

            const submit = () => {
                const val = (ta.value || "").trim();
                if (!val) { ta.focus(); return; }
                const host = promoteToBranch(targetNode);
                targetNode.dataset.collapsed = "false";
                const tmp = document.createElement("div");
                tmp.innerHTML = buildChildHtml("Nina Alvarez", "@nalvarez", AVATARS.nina, val);
                const childEl = tmp.firstElementChild;
                host.appendChild(childEl);
                closeInlineComposer();
                refreshReplyCounts();
                childEl.scrollIntoView({ behavior: "smooth", block: "center" });
                toast("Reply added");
            };

            box.querySelector(".ic-cancel").addEventListener("click", closeInlineComposer);
            box.querySelector(".ic-submit").addEventListener("click", submit);
            ta.addEventListener("keydown", (ev) => {
                if ((ev.metaKey || ev.ctrlKey) && ev.key === "Enter") { ev.preventDefault(); submit(); }
                if (ev.key === "Escape") { ev.stopPropagation(); closeInlineComposer(); }
            });
        }

        function syncBookmarkUI() {
            const isSaved = savedSet.has(activeThreadId);
            if (bookmarkBtn) {
                bookmarkBtn.setAttribute("aria-pressed", String(isSaved));
                const svg = bookmarkBtn.querySelector("svg");
                if (svg) svg.setAttribute("fill", isSaved ? "currentColor" : "none");
            }
            root.querySelectorAll(".queue-row").forEach((row) => {
                const s = savedSet.has(row.dataset.threadId);
                row.dataset.saved = String(s);
                const flags = row.querySelector(".qr-flags");
                const existing = flags?.querySelector(".qr-dot.saved");
                if (s && !existing && flags) {
                    const d = document.createElement("span");
                    d.className = "qr-dot saved";
                    d.title = "Saved";
                    flags.appendChild(d);
                } else if (!s && existing) existing.remove();
            });
        }

        const snapshots = {
            "t-1496": {
                num: "#1496",
                title: titleEl.textContent,
                meta: metaEl.innerHTML,
                opHtml: opEl.innerHTML,
                repliesHtml: repliesContainer.innerHTML,
                solved: !paneStatus.hidden,
            },
        };

        function updateUnreadPip() {
            const any = Array.from(root.querySelectorAll(".queue-row")).some((r) => r.dataset.unread === "true");
            const pip = root.querySelector("#rail-unread-pip");
            if (pip) pip.hidden = !any;
        }

        function buildTopReplyNode(r) {
            const code = r.code ? `<div class="code-wrap"><div class="code-top"><span>${escapeHtml(r.codeFile || "snippet.css")}</span><button type="button" class="copy-code-btn">Copy</button></div><pre><code data-lang="css">${escapeHtml(r.code)}</code></pre></div>` : "";
            const flag = r.solved ? `<span class="accepted-flag"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5L20 7"/></svg>Accepted answer</span>` : "";
            return `<article class="comment-node ${r.solved ? "is-solution" : ""}" ${r.solved ? 'id="accepted-solution"' : ""} data-collapsed="false"><div class="comment-row"><div class="comment-gutter"><img src="${r.avatar}" alt="${escapeHtml(r.name)}" class="avatar ${r.illus ? "is-illus" : ""}" /></div><div class="comment-body"><div class="post-byline"><strong>${escapeHtml(r.name)}</strong><span class="handle">${escapeHtml(r.handle)}</span><time>${escapeHtml(r.time)}</time>${flag}</div><div class="post-prose"><p>${escapeHtml(r.text).replace(/`([^`]+)`/g, "<code>$1</code>")}</p>${code}</div><div class="post-actions"><button type="button" class="vote-btn" data-action="upvote" aria-pressed="false"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg><span>${r.votes}</span></button><button type="button" class="plain-act" data-action="inline-reply">Reply</button></div></div></div></article>`;
        }

        function openThread(id) {
            if (id === activeThreadId) { closeListDrawer(); return; }
            closeInlineComposer();

            snapshots[activeThreadId] = {
                num: paneCrumb.textContent.split("·").pop().trim(),
                title: titleEl.textContent,
                meta: metaEl.innerHTML,
                opHtml: opEl.innerHTML,
                repliesHtml: repliesContainer.innerHTML,
                solved: !paneStatus.hidden,
            };
            activeThreadId = id;

            root.querySelectorAll(".queue-row").forEach((row) => {
                if (row.dataset.threadId === id) {
                    row.dataset.active = "true";
                    row.dataset.unread = "false";
                    row.querySelector(".qr-dot.unread")?.remove();
                } else delete row.dataset.active;
            });
            moveQueueGlider();
            updateUnreadPip();
            syncBookmarkUI();

            readingColumn.dataset.swapping = "true";
            setTimeout(() => {
                if (snapshots[id]) {
                    const s = snapshots[id];
                    paneCrumb.textContent = `Color & Craft · ${s.num}`;
                    paneLiveTitle.textContent = s.title;
                    paneStatus.hidden = !s.solved;
                    jumpSolBtn.hidden = !s.solved;
                    titleEl.textContent = s.title;
                    metaEl.innerHTML = s.meta;
                    opEl.innerHTML = s.opHtml;
                    repliesContainer.innerHTML = s.repliesHtml;
                } else if (EXTRA_THREADS[id]) {
                    const t = EXTRA_THREADS[id];
                    paneCrumb.textContent = `Color & Craft · ${t.num}`;
                    paneLiveTitle.textContent = t.title;
                    paneStatus.hidden = !t.solved;
                    jumpSolBtn.hidden = !t.solved;
                    titleEl.textContent = t.title;
                    metaEl.textContent = t.meta;
                    const opCode = t.op.code ? `<div class="code-wrap"><div class="code-top"><span>${escapeHtml(t.op.codeFile)}</span><button type="button" class="copy-code-btn">Copy</button></div><pre><code data-lang="css">${escapeHtml(t.op.code)}</code></pre></div>` : "";
                    opEl.innerHTML = `<div class="comment-row"><div class="comment-gutter"><img src="${t.op.avatar}" alt="${escapeHtml(t.op.name)}" class="avatar ${t.op.illus ? "is-illus" : ""}" /></div><div class="comment-body"><div class="post-byline"><strong>${escapeHtml(t.op.name)}</strong><span class="role-tag">Author</span><span class="handle">${escapeHtml(t.op.handle)}</span><time>${escapeHtml(t.op.time)}</time></div><div class="post-prose">${t.op.paragraphs.map((p) => `<p>${escapeHtml(p).replace(/`([^`]+)`/g, "<code>$1</code>")}</p>`).join("")}${opCode}</div><div class="post-actions"><button type="button" class="vote-btn" data-action="upvote" aria-pressed="false"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg><span>${t.op.votes}</span></button><button type="button" class="plain-act" data-action="reply-top">Reply</button></div></div></div>`;
                    repliesContainer.innerHTML = t.replies.map(buildTopReplyNode).join("");
                }

                readingColumn.querySelectorAll("pre code").forEach(highlightCss);
                refreshReplyCounts();
                if (paneBar) paneBar.dataset.scrolled = "false";
                threadScroll?.scrollTo({ top: 0, behavior: "instant" });
                maxScroll = Math.max(1, threadScroll.scrollHeight - threadScroll.clientHeight);
                updateScrollUI();
                delete readingColumn.dataset.swapping;
            }, 135);

            closeListDrawer();
        }

        function applyListFilters() {
            const q = searchTerm.trim().toLowerCase();
            let visible = 0;
            root.querySelectorAll(".queue-row").forEach((row) => {
                const matchTab =
                    listFilter === "all" ||
                    (listFilter === "unread" && row.dataset.unread === "true") ||
                    (listFilter === "solved" && row.dataset.solved === "true") ||
                    (listFilter === "saved" && savedSet.has(row.dataset.threadId));
                const matchText =
                    !q ||
                    row.querySelector(".qr-title").textContent.toLowerCase().includes(q) ||
                    row.querySelector(".qr-preview").textContent.toLowerCase().includes(q);
                const show = matchTab && matchText;
                row.hidden = !show;
                if (show) visible++;
            });

            const titles = { all: "Color & Craft", unread: "Unread", solved: "Solved", saved: "Saved" };
            const headingEl = root.querySelector("#list-heading");
            if (headingEl) headingEl.textContent = titles[listFilter] || "Color & Craft";
            const countEl = root.querySelector("#list-count");
            if (countEl) countEl.textContent = String(visible);
            const emptyEl = root.querySelector("#list-empty");
            if (emptyEl) emptyEl.hidden = visible > 0;

            root.querySelectorAll("[data-list-filter]").forEach((b) => {
                if (b.dataset.listFilter === listFilter) b.dataset.active = "true";
                else delete b.dataset.active;
            });
            root.querySelectorAll("[data-rail]").forEach((b) => {
                if (b.dataset.rail === listFilter) b.dataset.active = "true";
                else delete b.dataset.active;
            });

            requestAnimationFrame(() => { moveTabGlider(); moveQueueGlider(); });
        }

        function stepThread(delta) {
            const visible = Array.from(root.querySelectorAll(".queue-row")).filter((r) => !r.hidden);
            if (!visible.length) return;
            const idx = visible.findIndex((r) => r.dataset.threadId === activeThreadId);
            openThread(visible[(idx + delta + visible.length) % visible.length].dataset.threadId);
        }

        const ntModal = root.querySelector("#new-thread-modal");
        const ntForm = root.querySelector("#new-thread-form");
        const ntTitle = root.querySelector("#nt-title");
        const ntBody = root.querySelector("#nt-body");

        function openNewThread() {
            closeThemePopover();
            closeTrackPopover();
            ntModal.hidden = false;
            ntTitle.value = "";
            ntBody.value = "";
            ntTitle.focus();
        }
        function closeNewThread() { ntModal.hidden = true; }

        root.querySelectorAll('[data-action="new-thread"]').forEach((b) => b.addEventListener("click", openNewThread));
        root.querySelectorAll('[data-action="close-new-thread"]').forEach((b) => b.addEventListener("click", closeNewThread));
        ntModal?.addEventListener("click", (e) => { if (e.target === ntModal) closeNewThread(); });

        ntForm?.addEventListener("submit", (e) => {
            e.preventDefault();
            const title = (ntTitle.value || "").trim();
            const body = (ntBody.value || "").trim();
            if (!title || !body) return;

            const id = `t-${threadSeq}`;
            const num = `#${threadSeq++}`;

            EXTRA_THREADS[id] = {
                num,
                title,
                meta: "0 replies · 1 view · Just now",
                solved: false,
                op: {
                    name: "Nina Alvarez",
                    handle: "@nalvarez",
                    avatar: AVATARS.nina,
                    time: "Just now",
                    votes: 1,
                    paragraphs: body.split(/\r?\n\s*\r?\n/).filter(Boolean),
                },
                replies: [],
            };

            const row = document.createElement("button");
            row.type = "button";
            row.className = "queue-row";
            row.dataset.threadId = id;
            row.dataset.solved = "false";
            row.dataset.unread = "false";
            row.dataset.saved = "false";
            row.innerHTML = `<div class="qr-top"><span class="qr-num">${num}</span><span class="qr-flags"></span><time>now</time></div><strong class="qr-title">${escapeHtml(title)}</strong><p class="qr-preview">${escapeHtml(body.slice(0, 92))}</p><div class="qr-foot"><img src="${AVATARS.nina}" alt="" /><span>Nina Alvarez</span><span class="qr-replies" data-reply-count="${id}">0</span></div>`;
            row.addEventListener("click", () => openThread(id));
            queueGlider.after(row);

            closeNewThread();
            listFilter = "all";
            searchTerm = "";
            const filterInput = root.querySelector("#thread-filter-input");
            if (filterInput) filterInput.value = "";
            applyListFilters();
            openThread(id);
            toast(`Published ${num}`);
        });

        readingColumn?.addEventListener("click", async (e) => {
            const toggleBtn = e.target.closest('[data-action="toggle-collapse"]');
            if (toggleBtn) {
                const isLine =
                    toggleBtn.classList.contains("branch-elbow") ||
                    toggleBtn.classList.contains("sibling-trunk");
                const node = isLine
                    ? toggleBtn.closest(".comment-children")?.closest(".comment-node")
                    : toggleBtn.closest(".comment-node");
                if (node) node.dataset.collapsed = String(node.dataset.collapsed !== "true");
                return;
            }

            const inlineBtn = e.target.closest('[data-action="inline-reply"]');
            if (inlineBtn) {
                const node = inlineBtn.closest(".comment-node");
                if (node) openInlineComposer(node);
                return;
            }

            const topReplyBtn = e.target.closest('[data-action="reply-top"]');
            if (topReplyBtn && replyInput) {
                closeInlineComposer();
                setComposerMode("write");
                replyInput.scrollIntoView({ behavior: "smooth", block: "center" });
                replyInput.focus();
                return;
            }

            const voteBtn = e.target.closest('[data-action="upvote"]');
            if (voteBtn) {
                const pressed = voteBtn.getAttribute("aria-pressed") === "true";
                voteBtn.setAttribute("aria-pressed", String(!pressed));
                const num = voteBtn.querySelector("span");
                if (num) num.textContent = String(Number(num.textContent) + (pressed ? -1 : 1));
                return;
            }

            const reactBtn = e.target.closest(".react-btn");
            if (reactBtn) {
                const pressed = reactBtn.getAttribute("aria-pressed") === "true";
                reactBtn.setAttribute("aria-pressed", String(!pressed));
                const num = reactBtn.querySelector("span");
                if (num) num.textContent = String(Number(num.textContent) + (pressed ? -1 : 1));
                return;
            }

            const copyBtn = e.target.closest(".copy-code-btn");
            if (copyBtn) {
                const code = copyBtn.closest(".code-wrap")?.querySelector("code")?.textContent || "";
                try { await navigator.clipboard.writeText(code); } catch (_) { }
                copyBtn.textContent = "Copied";
                setTimeout(() => (copyBtn.textContent = "Copy"), 1500);
            }
        });

        root.querySelector('[data-action="collapse-all"]')?.addEventListener("click", (e) => {
            allCollapsed = !allCollapsed;
            repliesContainer.querySelectorAll(".comment-node.has-children").forEach((n) => {
                n.dataset.collapsed = String(allCollapsed);
            });
            e.currentTarget.textContent = allCollapsed ? "Expand all" : "Collapse all";
        });

        root.querySelectorAll(".queue-row").forEach((row) => {
            row.addEventListener("click", () => openThread(row.dataset.threadId));
        });
        root.querySelectorAll("[data-list-filter]").forEach((btn) => {
            btn.addEventListener("click", () => { listFilter = btn.dataset.listFilter; applyListFilters(); });
        });
        root.querySelectorAll("[data-rail]").forEach((btn) => {
            btn.addEventListener("click", () => {
                listFilter = btn.dataset.rail;
                applyListFilters();
                if (window.innerWidth <= 1080) openListDrawer();
                else if (root.dataset.zen === "true") toggleZen(false);
            });
        });
        root.querySelector("#thread-filter-input")?.addEventListener("input", (e) => {
            searchTerm = e.target.value;
            applyListFilters();
        });
        root.querySelectorAll(".sort-chip[data-sort]").forEach((btn) => {
            btn.addEventListener("click", () => {
                if (btn.dataset.active === "true") return;
                root.querySelectorAll(".sort-chip[data-sort]").forEach((b) => delete b.dataset.active);
                btn.dataset.active = "true";
                Array.from(repliesContainer.children).reverse().forEach((n) => repliesContainer.appendChild(n));
            });
        });

        function setComposerMode(mode) {
            root.querySelectorAll("[data-comp-mode]").forEach((b) => {
                if (b.dataset.compMode === mode) b.dataset.active = "true";
                else delete b.dataset.active;
            });
            if (mode === "preview") {
                replyPreview.innerHTML = renderMd(replyInput.value);
                replyPreview.hidden = false;
                replyInput.hidden = true;
            } else {
                replyPreview.hidden = true;
                replyInput.hidden = false;
            }
        }
        root.querySelectorAll("[data-comp-mode]").forEach((b) => {
            b.addEventListener("click", () => setComposerMode(b.dataset.compMode));
        });

        function postReply() {
            const raw = (replyInput.value || "").trim();
            if (!raw) { toast("Write a reply first"); replyInput.focus(); return; }
            const node = document.createElement("article");
            node.className = "comment-node";
            node.dataset.collapsed = "false";
            node.innerHTML = `<div class="comment-row"><div class="comment-gutter"><img src="${AVATARS.nina}" alt="Nina Alvarez" class="avatar" /></div><div class="comment-body"><div class="post-byline"><strong>Nina Alvarez</strong><span class="handle">@nalvarez</span><time>Just now</time></div><div class="post-prose">${renderMd(raw)}</div><div class="post-actions"><button type="button" class="vote-btn" data-action="upvote" aria-pressed="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg><span>1</span></button><button type="button" class="plain-act" data-action="inline-reply">Reply</button></div></div></div>`;
            repliesContainer.appendChild(node);
            replyInput.value = "";
            setComposerMode("write");
            refreshReplyCounts();
            node.scrollIntoView({ behavior: "smooth", block: "center" });
            toast("Reply posted");
        }

        root.querySelector("#post-reply-btn")?.addEventListener("click", postReply);
        replyInput?.addEventListener("keydown", (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); postReply(); }
        });

        function openListDrawer() { listPane.dataset.open = "true"; drawerScrim.hidden = false; }
        function closeListDrawer() { delete listPane.dataset.open; drawerScrim.hidden = true; }
        function jumpToSolution() {
            const target = root.querySelector("#accepted-solution");
            if (!target) { toast("No accepted answer yet"); return; }
            target.scrollIntoView({ behavior: "smooth", block: "center" });
            target.classList.add("flash");
            setTimeout(() => target.classList.remove("flash"), 1400);
        }

        root.querySelector("#jump-solution-btn")?.addEventListener("click", jumpToSolution);
        root.querySelector('[data-action="go-top"]')?.addEventListener("click", () => {
            threadScroll?.scrollTo({ top: 0, behavior: "smooth" });
        });
        root.querySelector('[data-action="open-list"]')?.addEventListener("click", openListDrawer);
        root.querySelector('[data-action="close-list"]')?.addEventListener("click", closeListDrawer);
        drawerScrim?.addEventListener("click", closeListDrawer);

        root.querySelector("#watch-btn")?.addEventListener("click", (e) => {
            const btn = e.currentTarget;
            const next = btn.getAttribute("aria-pressed") !== "true";
            btn.setAttribute("aria-pressed", String(next));
            toast(next ? "Watching thread" : "Stopped watching");
        });

        bookmarkBtn?.addEventListener("click", () => {
            if (savedSet.has(activeThreadId)) {
                savedSet.delete(activeThreadId);
                toast("Removed from Saved");
            } else {
                savedSet.add(activeThreadId);
                toast("Saved to reading queue");
            }
            persistSaved();
            syncBookmarkUI();
            if (listFilter === "saved") applyListFilters();
        });

        root.querySelector("#copy-link-btn")?.addEventListener("click", async () => {
            try { await navigator.clipboard.writeText(`${location.origin}${location.pathname}#${activeThreadId}`); } catch (_) { }
            toast("Link copied");
        });

        const palette = root.querySelector("#palette");
        const palInput = root.querySelector("#palette-input");
        const palList = root.querySelector("#palette-list");
        let palIdx = 0;

        function getCommands() {
            return [
                ...Array.from(root.querySelectorAll(".queue-row")).map((row) => ({
                    label: row.querySelector(".qr-title").textContent,
                    meta: row.querySelector(".qr-num").textContent,
                    run: () => openThread(row.dataset.threadId),
                })),
                { label: "New thread", meta: "N", run: openNewThread },
                { label: root.dataset.zen === "true" ? "Exit focus mode" : "Focus mode", meta: "F", run: () => toggleZen() },
                { label: audio.paused ? "Play music" : "Pause music", meta: TRACKS[trackIdx].title, run: togglePlay },
                { label: "Next track", meta: "Audio", run: () => loadTrack(trackIdx + 1, true) },
                { label: "Jump to accepted answer", meta: "H", run: jumpToSolution },
                ...PRESETS.map((p) => ({
                    label: `Theme: ${p.label}`,
                    meta: p.mode,
                    run: () => applyTheme(p.id),
                })),
            ];
        }

        function renderPalette() {
            const q = (palInput.value || "").trim().toLowerCase();
            const filtered = getCommands().filter((c) => !q || c.label.toLowerCase().includes(q));
            palIdx = Math.min(palIdx, Math.max(0, filtered.length - 1));
            palList.innerHTML = "";
            filtered.forEach((cmd, i) => {
                const b = document.createElement("button");
                b.type = "button";
                b.className = "pal-item";
                if (i === palIdx) b.dataset.selected = "true";
                b.innerHTML = `<span>${escapeHtml(cmd.label)}</span><span>${escapeHtml(cmd.meta)}</span>`;
                b.addEventListener("click", () => { closePalette(); cmd.run(); });
                palList.appendChild(b);
            });
        }

        function openPalette() {
            closeThemePopover();
            closeTrackPopover();
            palette.hidden = false;
            palInput.value = "";
            palIdx = 0;
            renderPalette();
            palInput.focus();
        }
        function closePalette() { palette.hidden = true; }

        root.querySelector('[data-action="open-palette"]')?.addEventListener("click", openPalette);
        palette?.addEventListener("click", (e) => { if (e.target === palette) closePalette(); });
        palInput?.addEventListener("input", () => { palIdx = 0; renderPalette(); });
        palInput?.addEventListener("keydown", (e) => {
            const items = Array.from(palList.querySelectorAll(".pal-item"));
            if (e.key === "ArrowDown") {
                e.preventDefault();
                palIdx = (palIdx + 1) % Math.max(1, items.length);
                renderPalette();
            } else if (e.key === "ArrowUp") {
                e.preventDefault();
                palIdx = (palIdx - 1 + items.length) % Math.max(1, items.length);
                renderPalette();
            } else if (e.key === "Enter" && items[palIdx]) {
                e.preventDefault();
                items[palIdx].click();
            }
        });

        document.addEventListener("keydown", (e) => {
            const tag = (e.target && e.target.tagName) || "";
            const typing = tag === "INPUT" || tag === "TEXTAREA";

            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                if (palette.hidden) openPalette(); else closePalette();
                return;
            }
            if (e.key === "Escape") {
                if (!palette.hidden) { closePalette(); return; }
                if (!ntModal.hidden) { closeNewThread(); return; }
                if (!themePopover.hidden) { closeThemePopover(); return; }
                if (!trackPopover.hidden) { closeTrackPopover(); return; }
                if (activeInlineComposer) { closeInlineComposer(); return; }
                if (listPane.dataset.open === "true") { closeListDrawer(); return; }
                if (root.dataset.zen === "true") { toggleZen(false); }
                return;
            }
            if (typing || !palette.hidden || !themePopover.hidden || !ntModal.hidden) return;

            if (e.key === "ArrowDown") { e.preventDefault(); stepThread(1); }
            else if (e.key === "ArrowUp") { e.preventDefault(); stepThread(-1); }
            else if (e.key.toLowerCase() === "f") { e.preventDefault(); toggleZen(); }
            else if (e.key.toLowerCase() === "n") { e.preventDefault(); openNewThread(); }
            else if (e.key.toLowerCase() === "c") {
                e.preventDefault();
                closeInlineComposer();
                replyInput?.scrollIntoView({ behavior: "smooth", block: "center" });
                replyInput?.focus();
            } else if (e.key.toLowerCase() === "t") { e.preventDefault(); toggleThemePopover(); }
            else if (e.key.toLowerCase() === "h") { jumpToSolution(); }
            else if (e.key.toLowerCase() === "m") { muteBtn?.click(); }
            else if (e.code === "Space" && tag !== "BUTTON" && tag !== "A") { e.preventDefault(); togglePlay(); }
        });

        updateUnreadPip();
        syncBookmarkUI();
        refreshReplyCounts();
        updateContrastReadout();
        requestAnimationFrame(() => requestAnimationFrame(refreshGeometry));
    }

    window.initForumApp = initForumApp;

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initForumApp);
    } else {
        initForumApp();
    }
})();