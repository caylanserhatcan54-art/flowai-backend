// public/widget.js
(function () {
  // -----------------------------
  // 1) Script tag ve ayarları bul
  // -----------------------------
  var currentScript =
    document.currentScript ||
    (function () {
      var scripts = document.getElementsByTagName("script");
      for (var i = 0; i < scripts.length; i++) {
        if (scripts[i].getAttribute("data-shop-id")) {
          return scripts[i];
        }
      }
      return null;
    })();

  if (!currentScript) {
    console.error("[AI Widget] data-shop-id içeren script bulunamadı.");
    return;
  }

  var shopId = currentScript.getAttribute("data-shop-id");
  var whatsappUrl = currentScript.getAttribute("data-whatsapp") || null;

  if (!shopId) {
    console.error("[AI Widget] data-shop-id eksik.");
    return;
  }

  // Backend base URL'yi script src'den çıkar
  var backendBase = (function () {
    try {
      var u = new URL(currentScript.src);
      return u.origin;
    } catch (e) {
      return "";
    }
  })();

  // -----------------------------
  // 2) Basit stil (CSS) ekle
  // -----------------------------
  var style = document.createElement("style");
  style.innerHTML = `
    .ai-widget-bubble {
      position: fixed;
      right: 20px;
      bottom: 20px;
      width: 56px;
      height: 56px;
      border-radius: 999px;
      background: #111827;
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 10px 25px rgba(15, 23, 42, 0.3);
      cursor: pointer;
      z-index: 2147480000;
      font-size: 24px;
    }

    .ai-widget-panel {
      position: fixed;
      right: 20px;
      bottom: 90px;
      width: 360px;
      max-height: 70vh;
      background: #ffffff;
      border-radius: 16px;
      box-shadow: 0 18px 40px rgba(15, 23, 42, 0.35);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      z-index: 2147480000;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }

    .ai-widget-header {
      padding: 12px 14px;
      background: linear-gradient(135deg, #111827, #1f2937);
      color: #f9fafb;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .ai-widget-title {
      font-size: 14px;
      font-weight: 600;
    }

    .ai-widget-subtitle {
      font-size: 11px;
      opacity: 0.8;
    }

    .ai-widget-close {
      cursor: pointer;
      font-size: 16px;
      line-height: 1;
    }

    .ai-widget-messages {
      flex: 1;
      padding: 10px 10px 4px;
      overflow-y: auto;
      background: #f3f4f6;
    }

    .ai-msg {
      margin-bottom: 8px;
      display: flex;
    }

    .ai-msg.ai-user {
      justify-content: flex-end;
    }

    .ai-msg.ai-user .ai-msg-bubble {
      background: #111827;
      color: #f9fafb;
      border-bottom-right-radius: 4px;
      border-bottom-left-radius: 14px;
    }

    .ai-msg.ai-bot {
      justify-content: flex-start;
    }

    .ai-msg.ai-bot .ai-msg-bubble {
      background: #e5e7eb;
      color: #111827;
      border-bottom-left-radius: 4px;
      border-bottom-right-radius: 14px;
    }

    .ai-msg-bubble {
      max-width: 85%;
      padding: 8px 10px;
      border-radius: 14px;
      font-size: 13px;
      line-height: 1.4;
      white-space: pre-wrap;
      word-break: break-word;
    }

    .ai-widget-input-area {
      padding: 8px;
      border-top: 1px solid #e5e7eb;
      background: #fff;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .ai-widget-input-row {
      display: flex;
      gap: 6px;
    }

    .ai-widget-input {
      flex: 1;
      padding: 6px 8px;
      border-radius: 999px;
      border: 1px solid #d1d5db;
      font-size: 13px;
      outline: none;
    }

    .ai-widget-input:focus {
      border-color: #111827;
    }

    .ai-widget-send-btn {
      padding: 6px 10px;
      border-radius: 999px;
      border: none;
      background: #111827;
      color: white;
      font-size: 13px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .ai-widget-send-btn:disabled {
      opacity: 0.6;
      cursor: default;
    }

    .ai-widget-footer-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .ai-widget-whatsapp-btn {
      border: none;
      background: #16a34a;
      color: white;
      font-size: 12px;
      border-radius: 999px;
      padding: 4px 8px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .ai-widget-whatsapp-btn span.icon {
      font-size: 14px;
    }

    .ai-widget-status {
      font-size: 10px;
      color: #6b7280;
    }

    @media (max-width: 480px) {
      .ai-widget-panel {
        width: calc(100% - 24px);
        right: 12px;
      }
      .ai-widget-bubble {
        right: 12px;
        bottom: 12px;
      }
    }
  `;
  document.head.appendChild(style);

  // -----------------------------
  // 3) DOM elemanlarını oluştur
  // -----------------------------
  var bubble = document.createElement("div");
  bubble.className = "ai-widget-bubble";
  bubble.innerHTML = "💬";

  var panel = document.createElement("div");
  panel.className = "ai-widget-panel";
  panel.style.display = "none";

  var header = document.createElement("div");
  header.className = "ai-widget-header";
  header.innerHTML = `
    <div>
      <div class="ai-widget-title">Yapay Zeka Asistanı</div>
      <div class="ai-widget-subtitle">Mağazanızla ilgili sorular sorun</div>
    </div>
    <div class="ai-widget-close">×</div>
  `;

  var messages = document.createElement("div");
  messages.className = "ai-widget-messages";

  var inputArea = document.createElement("div");
  inputArea.className = "ai-widget-input-area";

  var inputRow = document.createElement("div");
  inputRow.className = "ai-widget-input-row";

  var input = document.createElement("input");
  input.className = "ai-widget-input";
  input.placeholder = "Sorunuzu yazın...";

  var sendBtn = document.createElement("button");
  sendBtn.className = "ai-widget-send-btn";
  sendBtn.innerHTML = `<span>Gönder</span> ➤`;

  inputRow.appendChild(input);
  inputRow.appendChild(sendBtn);

  var footerRow = document.createElement("div");
  footerRow.className = "ai-widget-footer-row";

  var statusSpan = document.createElement("div");
  statusSpan.className = "ai-widget-status";
  statusSpan.textContent = "Anlık mağaza verisine göre yanıtlanıyor.";

  var whatsappBtn = null;
  if (whatsappUrl) {
    whatsappBtn = document.createElement("button");
    whatsappBtn.className = "ai-widget-whatsapp-btn";
    whatsappBtn.innerHTML = `<span class="icon">🟢</span><span>WhatsApp’tan devam et</span>`;
    whatsappBtn.addEventListener("click", function () {
      window.open(whatsappUrl, "_blank");
    });
  }

  if (whatsappBtn) {
    footerRow.appendChild(statusSpan);
    footerRow.appendChild(whatsappBtn);
  } else {
    footerRow.style.justifyContent = "flex-end";
    footerRow.appendChild(statusSpan);
  }

  inputArea.appendChild(inputRow);
  inputArea.appendChild(footerRow);

  panel.appendChild(header);
  panel.appendChild(messages);
  panel.appendChild(inputArea);

  document.body.appendChild(bubble);
  document.body.appendChild(panel);

  // -----------------------------
  // 4) Yardımcı fonksiyonlar
  // -----------------------------
  function addMessage(text, type) {
    var msg = document.createElement("div");
    msg.className = "ai-msg " + (type === "user" ? "ai-user" : "ai-bot");

    var bubble = document.createElement("div");
    bubble.className = "ai-msg-bubble";
    bubble.textContent = text;

    msg.appendChild(bubble);
    messages.appendChild(msg);
    messages.scrollTop = messages.scrollHeight;
  }

  function setLoading(isLoading) {
    sendBtn.disabled = isLoading;
    if (isLoading) {
      statusSpan.textContent = "Yanıt hazırlanıyor...";
    } else {
      statusSpan.textContent = "Anlık mağaza verisine göre yanıtlanıyor.";
    }
  }

  function sendQuestion() {
    var q = (input.value || "").trim();
    if (!q) return;

    addMessage(q, "user");
    input.value = "";
    setLoading(true);

    var payload = {
      shopId: shopId,
      question: q,
      currentUrl: window.location.href,
      pageHtml: document.documentElement.outerHTML,
      mode: "customer",
    };

    fetch(backendBase + "/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then(function (r) {
        return r.json();
      })
      .then(function (data) {
        setLoading(false);
        if (data && data.answer) {
          addMessage(data.answer, "bot");
        } else if (data && data.error) {
          addMessage("Bir hata oluştu: " + data.error, "bot");
        } else {
          addMessage("Şu anda cevap veremiyorum, lütfen tekrar deneyin.", "bot");
        }
      })
      .catch(function (err) {
        setLoading(false);
        addMessage("Sunucuya bağlanılamadı.", "bot");
        console.error("[AI Widget] Hata:", err);
      });
  }

  // -----------------------------
  // 5) Event listener’lar
  // -----------------------------
  bubble.addEventListener("click", function () {
    panel.style.display = panel.style.display === "none" ? "flex" : "none";
  });

  header
    .querySelector(".ai-widget-close")
    .addEventListener("click", function () {
      panel.style.display = "none";
    });

  sendBtn.addEventListener("click", sendQuestion);

  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      sendQuestion();
    }
  });

  // İlk karşılama mesajı
  addMessage(
    "Merhaba, bu mağazadaki ürünler hakkında sorularınızı cevaplayabilirim. Bana bir şey sorabilirsiniz. 😊",
    "bot"
  );
})();
