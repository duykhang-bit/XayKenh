(function () {
  const cfg = window.XAYKENH_CONFIG || {};
  const VISITED_KEY = "xaykenh_visited";
  const $ = (id) => document.getElementById(id);

  let channels = [];
  let visited = new Set(JSON.parse(localStorage.getItem(VISITED_KEY) || "[]"));

  // Nút đăng ký
  const reg = $("registerBtn");
  reg.href = cfg.FORM_URL || cfg.ADMIN_URL || "#";
  if (!cfg.FORM_URL) reg.textContent = "+ Nhắn admin để thêm kênh";

  // Chỉ chấp nhận link http/https (chặn javascript: ...)
  function safeUrl(u) {
    try {
      const url = new URL(String(u).trim());
      return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
    } catch {
      return null;
    }
  }

  function guessPlatform(url) {
    const h = new URL(url).hostname;
    if (h.includes("facebook") || h.includes("fb.")) return "Facebook";
    if (h.includes("tiktok")) return "TikTok";
    if (h.includes("youtube") || h.includes("youtu.be")) return "YouTube";
    if (h.includes("instagram")) return "Instagram";
    if (h.includes("threads")) return "Threads";
    return "Khác";
  }

  // CSV parser nhỏ, hỗ trợ dấu ngoặc kép và xuống dòng trong ô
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

  // Map cột Google Form theo từ khóa trong tiêu đề
  function rowsToChannels(rows) {
    if (rows.length < 2) return [];
    const head = rows[0].map((h) => h.toLowerCase());
    const find = (...keys) => head.findIndex((h) => keys.some((k) => h.includes(k)));
    const iTime = find("timestamp", "dấu thời gian");
    const iName = find("tên");
    const iUrl = find("link", "url");
    const iPlat = find("nền tảng", "platform");
    const iNote = find("ghi chú", "mô tả", "note");
    return rows.slice(1).map((r) => ({
      name: r[iName],
      url: r[iUrl],
      platform: iPlat >= 0 ? r[iPlat] : "",
      note: iNote >= 0 ? r[iNote] : "",
      date: iTime >= 0 ? r[iTime] : "",
    }));
  }

  async function load() {
    const all = [];
    try {
      const res = await fetch("channels.json", { cache: "no-store" });
      if (res.ok) all.push(...(await res.json()));
    } catch (e) { console.warn("channels.json:", e); }

    if (cfg.SHEET_CSV_URL) {
      try {
        const res = await fetch(cfg.SHEET_CSV_URL, { cache: "no-store" });
        if (res.ok) all.push(...rowsToChannels(parseCSV(await res.text())).reverse());
      } catch (e) { console.warn("Google Sheet:", e); }
    }

    // Làm sạch + bỏ trùng theo link
    const seen = new Set();
    channels = [];
    for (const c of all) {
      const url = safeUrl(c.url);
      if (!url || !c.name || seen.has(url)) continue;
      seen.add(url);
      channels.push({
        name: String(c.name).trim().slice(0, 80),
        url,
        platform: (c.platform || guessPlatform(url)).trim(),
        note: String(c.note || "").trim().slice(0, 200),
        date: String(c.date || "").trim(),
      });
    }

    const platforms = [...new Set(channels.map((c) => c.platform))].sort();
    for (const p of platforms) {
      const o = document.createElement("option");
      o.value = o.textContent = p;
      $("platform").appendChild(o);
    }
    render();
  }

  function saveVisited() {
    localStorage.setItem(VISITED_KEY, JSON.stringify([...visited]));
  }

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function render() {
    const q = $("search").value.trim().toLowerCase();
    const plat = $("platform").value;
    const hide = $("hideVisited").checked;
    const list = $("list");
    list.innerHTML = "";

    const shown = channels.filter((c) =>
      (!q || c.name.toLowerCase().includes(q) || c.note.toLowerCase().includes(q)) &&
      (!plat || c.platform === plat) &&
      (!hide || !visited.has(c.url))
    );

    const done = channels.filter((c) => visited.has(c.url)).length;
    $("stats").textContent = `${channels.length} kênh · bạn đã ghé ${done}`;

    if (!shown.length) {
      list.appendChild(el("div", "empty", hide && channels.length ? "Bạn đã ghé hết rồi 🎉" : "Chưa có kênh nào."));
      return;
    }

    for (const c of shown) {
      const isVisited = visited.has(c.url);
      const card = el("div", "card" + (isVisited ? " visited" : ""));
      card.appendChild(el("div", "avatar", c.name.charAt(0).toUpperCase()));

      const info = el("div", "info");
      info.appendChild(el("div", "name", c.name));
      info.appendChild(el("div", "meta", c.platform + (c.date ? " · " + c.date : "")));
      if (c.note) info.appendChild(el("div", "note", c.note));
      card.appendChild(info);

      const actions = el("div", "actions");
      const go = el("a", "btn primary", "Ghé kênh");
      go.href = c.url;
      go.target = "_blank";
      go.rel = "noopener noreferrer";
      go.addEventListener("click", () => { visited.add(c.url); saveVisited(); setTimeout(render, 300); });

      const mark = el("button", "btn " + (isVisited ? "done" : "ghost"), isVisited ? "✓ Đã ghé" : "Đánh dấu");
      mark.addEventListener("click", () => {
        isVisited ? visited.delete(c.url) : visited.add(c.url);
        saveVisited();
        render();
      });

      actions.append(go, mark);
      card.appendChild(actions);
      list.appendChild(card);
    }
  }

  $("search").addEventListener("input", render);
  $("platform").addEventListener("change", render);
  $("hideVisited").addEventListener("change", render);
  load();
})();
