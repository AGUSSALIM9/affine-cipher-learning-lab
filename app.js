(function () {
  "use strict";

  const elements = {
    keyA: document.getElementById("keyA"),
    keyB: document.getElementById("keyB"),
    inputText: document.getElementById("inputText"),
    textLabel: document.getElementById("textLabel"),
    keyStatus: document.getElementById("keyStatus"),
    processButton: document.getElementById("processButton"),
    resetButton: document.getElementById("resetButton"),
    copyButton: document.getElementById("copyButton"),
    resultPanel: document.getElementById("resultPanel"),
    resultTitle: document.getElementById("resultTitle"),
    resultText: document.getElementById("resultText"),
    resultNote: document.getElementById("resultNote"),
    stepsContent: document.getElementById("stepsContent"),
    tabs: Array.from(document.querySelectorAll(".mode-button")),
    presets: Array.from(document.querySelectorAll("[data-preset]"))
  };

  let mode = "encrypt";

  function getValues() {
    return {
      a: Number(elements.keyA.value),
      b: Number(elements.keyB.value),
      text: elements.inputText.value
    };
  }

  function updateKeyStatus() {
    const { a, b } = getValues();
    const validation = AffineCipher.validateKey(a, b);

    elements.keyStatus.className = `key-status is-visible ${validation.valid ? "is-valid" : "is-invalid"}`;
    elements.keyStatus.textContent = validation.reason;

    if (mode === "decrypt" && !validation.valid) {
      elements.processButton.disabled = true;
      elements.processButton.textContent = "Dekripsi diblokir";
    } else {
      elements.processButton.disabled = false;
      elements.processButton.textContent = mode === "encrypt" ? "Enkripsi sekarang" : "Dekripsi sekarang";
    }
  }

  function setMode(nextMode) {
    mode = nextMode;
    elements.tabs.forEach((tab) => {
      const active = tab.dataset.mode === mode;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    elements.textLabel.textContent = mode === "encrypt" ? "Plaintext" : "Ciphertext";
    elements.resultTitle.textContent = mode === "encrypt" ? "Ciphertext" : "Plaintext";
    updateKeyStatus();
  }

  function escapeHtml(value) {
    return value
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function renderSteps(result, operation) {
    const key = result.key;
    const rows = result.steps.map((step) => {
      if (!step.isLetter) {
        return `<tr><td>${escapeHtml(step.character)}</td><td>—</td><td>${escapeHtml(step.formula)}</td><td>${escapeHtml(step.output)}</td></tr>`;
      }
      return `<tr><td>${escapeHtml(step.character)}</td><td>${step.sourceIndex}</td><td>${escapeHtml(step.formula)}</td><td>${escapeHtml(step.output)}</td></tr>`;
    }).join("");

    const header = operation === "encrypt"
      ? `A mod 26 = ${key.normalizedA}, B mod 26 = ${key.normalizedB}`
      : `Invers A mod 26 = ${key.inverse}`;

    elements.stepsContent.innerHTML = `
      <div class="step-table">
        <p class="field-help">${header}</p>
        <table>
          <thead><tr><th>Huruf</th><th>Nilai x/y</th><th>Perhitungan</th><th>Hasil</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
  }

  function process() {
    const { a, b, text } = getValues();
    const result = mode === "encrypt"
      ? AffineCipher.encrypt(text, a, b)
      : AffineCipher.decrypt(text, a, b);

    if (result.error) {
      elements.resultPanel.hidden = false;
      elements.resultText.textContent = "—";
      elements.resultNote.textContent = result.error;
      renderSteps(result, mode);
      return;
    }

    elements.resultPanel.hidden = false;
    elements.resultText.textContent = result.output || "(hasil kosong)";
    elements.resultNote.textContent = mode === "encrypt"
      ? `Enkripsi selesai dengan A=${a}, B=${b}.`
      : `Dekripsi selesai dengan invers A=${result.key.inverse}.`;
    renderSteps(result, mode);
  }

  function applyPreset(name) {
    if (name === "pdf") {
      elements.keyA.value = "30";
      elements.keyB.value = "70";
      elements.inputText.value = "UNNES";
      setMode("encrypt");
    } else if (name === "valid") {
      elements.keyA.value = "5";
      elements.keyB.value = "8";
      elements.inputText.value = "AFFINE";
      setMode("encrypt");
    } else {
      elements.keyA.value = "17";
      elements.keyB.value = "20";
      elements.inputText.value = "SELAMAT DATANG!";
      setMode("encrypt");
    }
    updateKeyStatus();
  }

  function reset() {
    elements.keyA.value = "30";
    elements.keyB.value = "70";
    elements.inputText.value = "UNNES";
    elements.resultPanel.hidden = true;
    elements.stepsContent.innerHTML = `
      <div class="empty-state">
        <span>01</span>
        <p>Masukkan teks lalu tekan tombol proses untuk melihat perhitungan setiap huruf.</p>
      </div>`;
    setMode("encrypt");
  }

  elements.tabs.forEach((tab) => {
    tab.addEventListener("click", () => setMode(tab.dataset.mode));
  });

  elements.presets.forEach((button) => {
    button.addEventListener("click", () => applyPreset(button.dataset.preset));
  });

  elements.keyA.addEventListener("input", updateKeyStatus);
  elements.keyB.addEventListener("input", updateKeyStatus);
  elements.processButton.addEventListener("click", process);
  elements.resetButton.addEventListener("click", reset);
  elements.copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(elements.resultText.textContent);
      elements.copyButton.textContent = "Tersalin";
      window.setTimeout(() => {
        elements.copyButton.textContent = "Salin hasil";
      }, 1300);
    } catch (error) {
      elements.copyButton.textContent = "Gagal menyalin";
    }
  });

  updateKeyStatus();
})();
