(function () {
  const cfg = window.XAYKENH_CONFIG || {};
  const VISITED_KEY = "xaykenh_visited";
  const MINE_KEY = "xaykenh_mine"; // kênh mình đã gửi, hiện "Chờ duyệt" cho riêng người gửi
  const $ = (id) => document.getElementById(id);
  const apiEnabled = Boolean(cfg.API_URL);

  const PLATFORMS = {
    Facebook: { color: "linear-gradient(135deg,#1877f2,#3b82f6)", icon: "f" },
    TikTok: { color: "linear-gradient(135deg,#111,#ff0050)", icon: "♪" },
    YouTube: { color: "linear-gradient(135deg,#ff0000,#ff5a5a)", icon: "▶" },
    Instagram: { color: "linear-gradient(135deg,#f58529,#dd2a7b,#8134af)", icon: "◎" },
    Threads: { color: "linear-gradient(135deg,#222,#555)", icon: "@" },
    Khác: { color: "linear-gradient(135deg,#6366f1,#a855f7)", icon: "★" },
  };

  let channels = [];
  let platformFilter = "";
  const load = (k) => { try { return JSON.parse(localStorage.getItem(k) || "[]"); } catch { return []; } };
  const visited = new Set(load(VISITED_KEY));
  const saveVisited = () => localStorage.setItem(VISITED_KEY, JSON.stringify([...visited]));

  // Bỏ dấu tiếng Việt để tìm "khanh" ra "Khánh"
  const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").trim();

  function safeUrl(u) {
    try {
      const url = new URL(String(u).trim());
      return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
    } catch { return null; }
  }

  function guessPlatform(url) {
    const h = new URL(url).hostname;
    if (h.includes("facebook") || h.startsWith("fb.")) return "Facebook";
    if (h.includes("tiktok")) return "TikTok";
    if (h.includes("youtube") || h.includes("youtu.be")) return "YouTube";
    if (h.includes("instagram")) return "Instagram";
    if (h.includes("threads")) return "Threads";
    return "Khác";
  }

  function clean(list) {
    const seen = new Set();
    const out = [];
    for (const c of list) {
      const url = safeUrl(c.url);
      if (!url || !c.name || seen.has(url)) continue;
      seen.add(url);
      const p = String(c.platform || "").trim();
      out.push({
        name: String(c.name).trim().slice(0, 80),
        url,
        platform: PLATFORMS[p] ? p : guessPlatform(url),
        note: String(c.note || "").trim().slice(0, 150),
        pinned: Boolean(c.pinned),
        pending: Boolean(c.pending),
      });
    }
    return out;
  }

  async function fetchAll() {
    const base = [], approved = [];
    try {
      const res = await fetch("channels.json", { cache: "no-store" });
      if (res.ok) base.push(...(await res.json()));
    } catch (e) { console.warn("channels.json:", e); }
    if (apiEnabled) {
      try {
        const res = await fetch(cfg.API_URL);
        const data = await res.json();
        if (data.ok) approved.push(...data.items);
      } catch (e) { console.warn("API:", e); }
    }
    // Kênh mình gửi mà chưa được duyệt thì chỉ mình thấy, gắn nhãn "Chờ duyệt" (tự bỏ sau 7 ngày)
    const known = new Set([...base, ...approved].map((c) => safeUrl(c.url)));
    const week = Date.now() - 7 * 864e5;
    const mine = load(MINE_KEY).filter((c) => !known.has(safeUrl(c.url)) && (c.at || 0) > week);
    localStorage.setItem(MINE_KEY, JSON.stringify(mine));
    channels = clean([...base, ...mine.map((c) => ({ ...c, pending: true })), ...approved]);
    channels.sort((a, b) => b.pinned - a.pinned); // kênh admin luôn ở đầu
    renderChips();
    render();
  }

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function renderChips() {
    const box = $("chips");
    box.innerHTML = "";
    const counts = {};
    channels.forEach((c) => (counts[c.platform] = (counts[c.platform] || 0) + 1));
    const items = [["", `Tất cả (${channels.length})`], ...Object.keys(counts).sort().map((p) => [p, `${p} (${counts[p]})`])];
    if (items.length <= 2) return; // chỉ 1 nền tảng thì khỏi hiện bộ lọc
    for (const [val, label] of items) {
      const b = el("button", "chip" + (platformFilter === val ? " on" : ""), label);
      b.type = "button";
      b.onclick = () => { platformFilter = val; renderChips(); render(); };
      box.appendChild(b);
    }
  }

  function render() {
    const q = norm($("search").value);
    const hide = $("hideVisited").checked;
    const list = $("list");
    list.innerHTML = "";

    const done = channels.filter((c) => visited.has(c.url)).length;
    $("statTotal").textContent = channels.length;
    $("statVisited").textContent = done;
    $("statLeft").textContent = channels.length - done;

    const shown = channels.filter((c) =>
      (!q || norm(c.name).includes(q) || norm(c.note).includes(q) || norm(c.url).includes(q)) &&
      (!platformFilter || c.platform === platformFilter) &&
      (!hide || !visited.has(c.url))
    );

    if (!shown.length) {
      const msg = q ? `Không tìm thấy kênh nào khớp "${$("search").value.trim()}"`
        : hide && channels.length ? "Bạn đã ghé hết rồi 🎉" : "Chưa có kênh nào. Thêm kênh đầu tiên nhé!";
      list.appendChild(el("div", "empty", msg));
      return;
    }

    shown.forEach((c, i) => {
      const isVisited = visited.has(c.url);
      const p = PLATFORMS[c.platform] || PLATFORMS["Khác"];
      const card = el("div", "card" + (c.pinned ? " pinned" : "") + (isVisited ? " visited" : ""));
      card.style.animationDelay = Math.min(i * 30, 300) + "ms";

      const av = el("div", "avatar", c.name.charAt(0).toUpperCase());
      av.style.background = p.color;
      card.appendChild(av);

      const info = el("div", "info");
      info.appendChild(el("div", "name", c.name));
      const meta = el("div", "meta");
      const badge = el("span", "badge", `${p.icon} ${c.platform}`);
      badge.style.background = p.color;
      badge.style.color = "#fff";
      meta.appendChild(badge);
      if (c.pinned) meta.appendChild(el("span", "badge admin", "⭐ Admin"));
      if (c.pending) meta.appendChild(el("span", "badge admin", "⏳ Chờ duyệt"));
      info.appendChild(meta);
      if (c.note) info.appendChild(el("div", "note", "💬 " + c.note));
      card.appendChild(info);

      const actions = el("div", "actions");
      const go = el("a", "btn primary", "Ghé →");
      go.href = c.url;
      go.target = "_blank";
      go.rel = "noopener noreferrer";
      go.onclick = () => { visited.add(c.url); saveVisited(); setTimeout(render, 400); };
      const mark = el("button", "btn " + (isVisited ? "done" : "ghost"), isVisited ? "✓ Đã ghé" : "Đánh dấu");
      mark.onclick = () => { isVisited ? visited.delete(c.url) : visited.add(c.url); saveVisited(); render(); };
      actions.append(go, mark);
      card.appendChild(actions);
      list.appendChild(card);
    });
  }

  function toast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("show"), 2600);
  }

  // ---- Thêm kênh ----
  const modal = $("modal");
  const form = $("addForm");
  const openModal = () => { modal.hidden = false; $("formMsg").textContent = ""; form.name.focus(); };
  const closeModal = () => { modal.hidden = true; };

  $("addBtn").onclick = openModal;
  $("formFoot").textContent = apiEnabled ? "Admin duyệt xong là kênh hiện cho mọi người." :
    "Bấm Gửi sẽ mở Messenger của admin, nội dung đã được copy sẵn, bạn chỉ cần dán và gửi.";
  modal.addEventListener("click", (e) => { if (e.target === modal || e.target.hasAttribute("data-close")) closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });


  form.onsubmit = async (e) => {
    e.preventDefault();
    const data = {
      name: form.name.value.trim(),
      url: safeUrl(form.url.value),
      platform: "",
      note: form.note.value.trim(),
    };
    const msg = $("formMsg");
    if (!data.name) return (msg.textContent = "Nhập tên kênh nhé.");
    if (!data.url) return (msg.textContent = "Link chưa đúng, copy link kênh dán vào nhé (bắt đầu bằng https://).");
    data.platform = guessPlatform(data.url);
    if (channels.some((c) => c.url === data.url)) return (msg.textContent = "Kênh này có trong danh sách rồi.");

    if (!apiEnabled) {
      // Dòng cuối là đoạn admin copy dán thẳng vào channels.json
      const line = JSON.stringify({ name: data.name, url: data.url, platform: data.platform, note: data.note }) + ",";
      const text = `Thêm kênh giúp mình nha!\nTên kênh: ${data.name}\nLink: ${data.url}` + (data.note ? `\nNhắn: ${data.note}` : "") + `\n\n${line}`;
      // Không await để trình duyệt điện thoại không chặn mở Messenger
      try { navigator.clipboard.writeText(text).catch(() => {}); } catch {}
      window.open(cfg.MESSENGER_URL || cfg.ADMIN_URL, "_blank", "noopener");
      form.reset();
      closeModal();
      return toast("Đã copy! Dán vào tin nhắn gửi admin là xong 👍");
    }

    const btn = form.querySelector("[type=submit]");
    btn.disabled = true;
    btn.textContent = "Đang gửi...";
    try {
      // text/plain để trình duyệt không gửi preflight (Apps Script không hỗ trợ OPTIONS)
      const res = await fetch(cfg.API_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "submit", ...data }),
      });
      const out = await res.json();
      if (!out.ok) { msg.textContent = out.error || "Gửi không được, thử lại nhé."; return; }
      const mine = load(MINE_KEY);
      mine.push({ ...data, at: Date.now() });
      localStorage.setItem(MINE_KEY, JSON.stringify(mine));
      channels = clean([...channels.filter((c) => c.pinned), { ...data, pending: true }, ...channels.filter((c) => !c.pinned)]);
      renderChips();
      render();
      form.reset();
      closeModal();
      toast("✅ Đã gửi! Chờ admin duyệt xíu là kênh hiện cho mọi người nha.");
    } catch (err) {
      msg.textContent = "Gửi không được, thử lại sau nhé.";
    } finally {
      btn.disabled = false;
      btn.textContent = "Gửi";
    }
  };

  $("search").addEventListener("input", render);
  $("hideVisited").addEventListener("change", render);
  fetchAll();
})();
