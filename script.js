document.addEventListener("DOMContentLoaded", () => {
  const passwordInput = document.getElementById("passwordInput");
  const toggleBtn = document.getElementById("toggleBtn");
  const strengthBar = document.getElementById("strengthBar");
  const strengthLabel = document.getElementById("strengthLabel");
  const entropyLabel = document.getElementById("entropyLabel");
  const feedbackList = document.getElementById("feedbackList");
  const breachBtn = document.getElementById("breachBtn");
  const breachResult = document.getElementById("breachResult");

  if (toggleBtn && passwordInput) {
    toggleBtn.addEventListener("click", () => {
      const isHidden = passwordInput.type === "password";
      passwordInput.type = isHidden ? "text" : "password";
      toggleBtn.textContent = isHidden ? "Hide" : "Show";
    });
  }

  if (passwordInput) {
    passwordInput.addEventListener("input", () => {
      if (breachResult) breachResult.classList.add("hidden");
      analyzePassword(passwordInput.value);
    });
  }

  function analyzePassword(pwd) {
    if (!pwd) {
      if (strengthBar) strengthBar.style.width = "0%";
      if (strengthLabel) strengthLabel.textContent = "Strength: —";
      if (entropyLabel) entropyLabel.textContent = "Entropy: 0 bits";
      if (feedbackList) feedbackList.innerHTML = "";
      return;
    }

    const checks = [
      { passed: pwd.length >= 12, text: "At least 12 characters long" },
      { passed: /[a-z]/.test(pwd), text: "Contains lowercase letters (a-z)" },
      { passed: /[A-Z]/.test(pwd), text: "Contains uppercase letters (A-Z)" },
      { passed: /[0-9]/.test(pwd), text: "Contains numbers (0-9)" },
      { passed: /[^A-Za-z0-9]/.test(pwd), text: "Contains special symbols (!@#$)" }
    ];

    let poolSize = 0;
    if (/[a-z]/.test(pwd)) poolSize += 26;
    if (/[A-Z]/.test(pwd)) poolSize += 26;
    if (/[0-9]/.test(pwd)) poolSize += 10;
    if (/[^A-Za-z0-9]/.test(pwd)) poolSize += 32;

    const entropy = poolSize > 0 ? Math.round(pwd.length * Math.log2(poolSize)) : 0;
    if (entropyLabel) entropyLabel.textContent = `Entropy: ${entropy} bits`;

    const width = Math.min((entropy / 80) * 100, 100);
    let color = "#ef4444";
    let label = "Weak";

    if (entropy >= 60) {
      color = "#22c55e";
      label = "Strong";
    } else if (entropy >= 36) {
      color = "#eab308";
      label = "Moderate";
    }

    if (strengthBar) {
      strengthBar.style.width = `${width}%`;
      strengthBar.style.backgroundColor = color;
    }
    if (strengthLabel) strengthLabel.textContent = `Strength: ${label}`;

    if (feedbackList) {
      feedbackList.innerHTML = checks
        .map(c => `<li class="${c.passed ? "pass" : "fail"}">${c.passed ? "✓" : "✗"} ${c.text}</li>`)
        .join("");
    }
  }

  async function sha1Hash(text) {
    const encoder = new TextEncoder();
    const data = encoder.encode(text);
    const hashBuffer = await crypto.subtle.digest("SHA-1", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, "0")).join("").toUpperCase();
  }

  if (breachBtn) {
    breachBtn.addEventListener("click", async () => {
      const password = passwordInput ? passwordInput.value : "";
      if (!password) {
        showBreachMessage("Please enter a password first.", "breach-info");
        return;
      }

      showBreachMessage("Hashing locally and checking breaches...", "breach-info");

      try {
        const fullHash = await sha1Hash(password);
        const prefix = fullHash.slice(0, 5);
        const suffix = fullHash.slice(5);

        const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`);
        if (!response.ok) throw new Error("API request failed");

        const text = await response.text();
        const lines = text.split("\n");

        let breachCount = 0;
        for (const line of lines) {
          const [hashSuffix, count] = line.trim().split(":");
          if (hashSuffix === suffix) {
            breachCount = parseInt(count, 10);
            break;
          }
        }

        if (breachCount > 0) {
          showBreachMessage(
            `Warning: This password appeared in ${breachCount.toLocaleString()} known data breaches. Do not use it.`,
            "breach-warn"
          );
        } else {
          showBreachMessage(
            "Good news: This password was not found in any known public data breaches.",
            "breach-safe"
          );
        }
      } catch (err) {
        showBreachMessage(
          "Could not connect to the Have I Been Pwned API. Check your internet connection.",
          "breach-info"
        );
      }
    });
  }

  function showBreachMessage(msg, styleClass) {
    if (!breachResult) return;
    breachResult.textContent = msg;
    breachResult.className = `breach-box ${styleClass}`;
  }
});