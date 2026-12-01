(function () {
  const cfg = window.XAYKENH_CONFIG || {};
  const KEY = "xaykenh_admin_key";
  const $ = (id) => document.getElementById(id);
  const TABS = [["pending", "⏳ Chờ duyệt"], ["approved", "✅ Đã duyệt"], ["rejected", "❌ Từ chối"]];
  let items = [];
  let tab = "pending";

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function toast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("show"), 2200);
  }
  const safeUrl = (u) => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : null; } catch { return null; } };

  async function load(key) {
    const res = await fetch(cfg.API_URL + "?action=admin&key=" + encodeURIComponent(key));
    return res.json();
  }

  async function act(action, id) {
    const res = await fetch(cfg.API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action, id, key: localStorage.getItem(KEY) }),
    });
    return res.json();
  }

  function render() {
    const tabs = $("tabs");
    tabs.innerHTML = "";
    for (const [val, label] of TABS) {
      const n = items.filter((i) => i.status === val).length;
      const b = el("button", "chip" + (tab === val ? " on" : ""), `${label} (${n})`);
      b.onclick = () => { tab = val; render(); };
      tabs.appendChild(b);
    }

    const list = $("list");
    list.innerHTML = "";
    const shown = items.filter((i) => i.status === tab);
    if (!shown.length) { list.appendChild(el("div", "empty", tab === "pending" ? "Không có kênh nào chờ duyệt 🎉" : "Trống")); return; }

    for (const it of shown) {
      const card = el("div", "card");
      const info = el("div", "info");
      info.appendChild(el("div", "name", it.name));
      const url = safeUrl(it.url);
      const a = el("a", "url", it.url);
      if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer"; }
      info.appendChild(a);
      if (it.note) info.appendChild(el("div", "note", "💬 " + it.note));
      if (it.time) info.appendChild(el("div", "time", new Date(it.time).toLocaleString("vi-VN")));
      card.appendChild(info);

      const actions = el("div", "actions");
      const btn = (label, cls, action, done) => {
        const b = el("button", "btn " + cls, label);
        b.onclick = async () => {
          if (action === "delete" && !confirm(`Xóa hẳn kênh "${it.name}"?`)) return;
          b.disabled = true;
          try {
            const out = await act(action, it.id);
            if (!out.ok) throw new Error(out.error);
            if (action === "delete") items = items.filter((x) => x !== it);
            else it.status = done;
            toast("Xong ✓");
            render();
          } catch (e) {
            toast("Lỗi: " + (e.message || "thử lại"));
            b.disabled = false;
          }
        };
        return b;
      };
      if (it.status !== "approved") actions.appendChild(btn("Duyệt", "ok", "approve", "approved"));
      if (it.status !== "rejected") actions.appendChild(btn(it.status === "approved" ? "Gỡ" : "Từ chối", "no", "reject", "rejected"));
      if (it.status === "rejected") actions.appendChild(btn("Xóa", "ghost", "delete"));
      card.appendChild(actions);
      list.appendChild(card);
    }
  }

  async function enter(key) {
    $("loginMsg").textContent = "";
    if (!cfg.API_URL) { $("loginMsg").textContent = "Trang duyệt chưa được nối với Google Sheet. Làm theo hướng dẫn rồi gửi link /exec cho người cài web."; return; }
    try {
      const out = await load(key);
      if (!out.ok) throw new Error(out.error);
      localStorage.setItem(KEY, key);
      items = out.items;
      $("login").hidden = true;
      $("panel").hidden = false;
      $("logout").hidden = false;
      render();
    } catch (e) {
      localStorage.removeItem(KEY);
      $("loginMsg").textContent = e.message || "Không kết nối được";
    }
  }

  $("login").onsubmit = (e) => { e.preventDefault(); enter($("key").value); };
  $("logout").onclick = () => { localStorage.removeItem(KEY); location.reload(); };
  const saved = localStorage.getItem(KEY);
  if (saved) enter(saved);
})();
