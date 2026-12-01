(function () {
  const cfg = window.XAYKENH_CONFIG || {};
  const VISITED_KEY = "xaykenh_visited";
  const MINE_KEY = "xaykenh_mine"; // kênh mình vừa thêm, hiện ngay trong lúc chờ Google Sheet cập nhật
  const $ = (id) => document.getElementById(id);
  const formEnabled = Boolean(cfg.FORM_ACTION && cfg.ENTRY && cfg.ENTRY.name && cfg.ENTRY.url);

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

  function parseCSV(text) {
    const rows = [];
    let row = [], cell = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (c === '"') q = false;
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
      else if (c !== "\r") cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  function rowsToChannels(rows) {
    if (rows.length < 2) return [];
    const head = rows[0].map(norm);
    const find = (...keys) => head.findIndex((h) => keys.some((k) => h.includes(k)));
    const iName = find("ten");
    const iUrl = find("link", "url");
    const iPlat = find("nen tang", "platform");
    const iNote = find("ghi chu", "loi nhan", "note");
    return rows.slice(1).map((r) => ({
      name: r[iName], url: r[iUrl],
      platform: iPlat >= 0 ? r[iPlat] : "",
      note: iNote >= 0 ? r[iNote] : "",
    }));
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
    const base = [], sheet = [];
    try {
      const res = await fetch("channels.json", { cache: "no-store" });
      if (res.ok) base.push(...(await res.json()));
    } catch (e) { console.warn("channels.json:", e); }
    if (cfg.SHEET_CSV_URL) {
      try {
        const res = await fetch(cfg.SHEET_CSV_URL, { cache: "no-store" });
        if (res.ok) sheet.push(...rowsToChannels(parseCSV(await res.text())).reverse());
      } catch (e) { console.warn("Google Sheet:", e); }
    }
    // Kênh mình thêm mà Sheet chưa có thì vẫn hiện (đánh dấu đang duyệt)
    const known = new Set([...base, ...sheet].map((c) => safeUrl(c.url)));
    const mine = load(MINE_KEY).filter((c) => !known.has(safeUrl(c.url)));
    localStorage.setItem(MINE_KEY, JSON.stringify(mine));
    channels = clean([...base, ...mine.map((c) => ({ ...c, pending: true })), ...sheet]);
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
      if (c.pending) meta.appendChild(el("span", "badge admin", "⏳ Kênh của bạn"));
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
  $("formFoot").textContent = formEnabled ? "" :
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

    if (!formEnabled) {
      const text = `Thêm kênh giúp mình nha!\nTên kênh: ${data.name}\nLink: ${data.url}` + (data.note ? `\nNhắn: ${data.note}` : "");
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
      const body = new URLSearchParams();
      for (const k of ["name", "url", "platform", "note"]) {
        if (cfg.ENTRY[k]) body.append(cfg.ENTRY[k], data[k]);
      }
      // Google Form không trả CORS, gửi no-cors là đủ để lưu câu trả lời
      await fetch(cfg.FORM_ACTION, { method: "POST", mode: "no-cors", body });
      const mine = load(MINE_KEY);
      mine.push(data);
      localStorage.setItem(MINE_KEY, JSON.stringify(mine));
      channels = clean([...channels.filter((c) => c.pinned), { ...data, pending: true }, ...channels.filter((c) => !c.pinned)]);
      renderChips();
      render();
      form.reset();
      closeModal();
      toast("🎉 Đã thêm kênh! Mọi người sẽ thấy sau vài phút.");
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
