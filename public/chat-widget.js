// public/chat-widget.js

(function () {
  // 🔹 Mağaza ID — embed scriptte sen vereceksin
  const SHOP_ID = window.FLOWAI_SHOP_ID || "shop_senin_idn"; // embed ederken override ediyorsun

  // 🔹 Backend URL
  const API_BASE = window.FLOWAI_API_BASE || "http://localhost:4000";

  // 🔹 Platform tespiti
  function detectPlatform() {
    const host = window.location.hostname;

    if (host.includes("trendyol.com")) return "trendyol";
    if (host.includes("hepsiburada.com")) return "hepsiburada";
    if (host.includes("n11.com")) return "n11";
    if (host.includes("amazon.")) return "amazon";
    if (host.includes("shopier.com")) return "shopier";
    if (host.includes("myshopify.com") || host.includes("shopify.com")) return "shopify";
    if (host.includes("ikas.com") || host.includes("ikas.shop")) return "ikas";
    if (host.includes("ciceksepeti.com")) return "ciceksepeti";
    if (host.includes("pttavm.com")) return "pttavm";

    return "generic";
  }

  const PLATFORM = detectPlatform();

  // 🔹 Basit widget UI (sen zaten bir tasarım yapmıştın, onun içine entegre edebilirsin)
  let history = [];

  async function sendMessageToBackend(userMessage) {
    history.push({ role: "user", content: userMessage });

    const body = {
      shopId: SHOP_ID,
      platform: PLATFORM,
      message: userMessage,
      history,
    };

    const resp = await fetch(`${API_BASE}/api/ai/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await resp.json();
    if (!data.ok) {
      console.error("AI ERROR:", data);
      return "Şu an yanıt veremiyorum, lütfen daha sonra tekrar dene.";
    }

    history.push({ role: "assistant", content: data.reply });
    return data.reply;
  }

  // 👇 Buradan sonrası tamamen HTML tarafı — istersen kendi tasarımınla birleştir
  function createWidget() {
    const container = document.createElement("div");
    container.id = "flowai-widget";
    container.style.position = "fixed";
    container.style.bottom = "20px";
    container.style.right = "20px";
    container.style.width = "320px";
    container.style.height = "420px";
    container.style.background = "#ffffff";
    container.style.borderRadius = "12px";
    container.style.boxShadow = "0 10px 30px rgba(0,0,0,0.2)";
    container.style.display = "flex";
    container.style.flexDirection = "column";
    container.style.overflow = "hidden";
    container.style.zIndex = "999999";

    container.innerHTML = `
      <div style="background:#111827;color:white;padding:10px 12px;font-size:14px;display:flex;justify-content:space-between;align-items:center;">
        <span>FlowAI Asistan</span>
        <span style="font-size:11px;opacity:0.8">Platform: ${PLATFORM}</span>
      </div>
      <div id="flowai-messages" style="flex:1;padding:10px;overflow-y:auto;font-size:13px;background:#f3f4f6;">
        <div style="margin-bottom:8px;">
          <div style="background:white;padding:8px 10px;border-radius:8px;max-width:90%;box-shadow:0 1px 3px rgba(0,0,0,0.08);">
            Merhaba! Ben mağazanızın yapay zeka asistanıyım. Bu sayfadaki ürünlerle ilgili sorularını sorabilirsin.
          </div>
        </div>
      </div>
      <div style="padding:8px;border-top:1px solid #e5e7eb;display:flex;gap:6px;">
        <input id="flowai-input" placeholder="Sorunu yaz..." style="flex:1;padding:6px 8px;font-size:13px;border-radius:6px;border:1px solid #d1d5db;outline:none;" />
        <button id="flowai-send" style="padding:6px 10px;font-size:13px;border:none;border-radius:6px;background:#111827;color:white;cursor:pointer;">Gönder</button>
      </div>
    `;

    document.body.appendChild(container);

    const msgBox = document.getElementById("flowai-messages");
    const input = document.getElementById("flowai-input");
    const sendBtn = document.getElementById("flowai-send");

    function appendMessage(text, from = "user") {
      const wrap = document.createElement("div");
      wrap.style.marginBottom = "8px";
      wrap.style.display = "flex";
      wrap.style.justifyContent = from === "user" ? "flex-end" : "flex-start";

      const bubble = document.createElement("div");
      bubble.style.maxWidth = "90%";
      bubble.style.padding = "8px 10px";
      bubble.style.borderRadius = "8px";
      bubble.style.boxShadow = "0 1px 3px rgba(0,0,0,0.08)";
      bubble.style.whiteSpace = "pre-wrap";
      bubble.style.fontSize = "13px";

      if (from === "user") {
        bubble.style.background = "#4f46e5";
        bubble.style.color = "white";
      } else {
        bubble.style.background = "white";
        bubble.style.color = "#111827";
      }

      bubble.innerText = text;
      wrap.appendChild(bubble);
      msgBox.appendChild(wrap);
      msgBox.scrollTop = msgBox.scrollHeight;
    }

    async function handleSend() {
      const text = (input.value || "").trim();
      if (!text) return;
      appendMessage(text, "user");
      input.value = "";
      appendMessage("Yazıyor...", "assistant");

      const loadingDiv = msgBox.lastChild;

      const reply = await sendMessageToBackend(text);
      msgBox.removeChild(loadingDiv);
      appendMessage(reply, "assistant");
    }

    sendBtn.addEventListener("click", handleSend);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") handleSend();
    });
  }

  // DOM hazır olunca widget’i ekle
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", createWidget);
  } else {
    createWidget();
  }
})();
