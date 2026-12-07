const form = document.querySelector("#shorten-form");
const input = document.querySelector("#url-input");
const submitButton = document.querySelector("#submit-button");
const message = document.querySelector("#message");
const result = document.querySelector("#result");
const shortLink = document.querySelector("#short-link");
const copyButton = document.querySelector("#copy-button");
const linksList = document.querySelector("#links-list");
const refreshButton = document.querySelector("#refresh-button");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  message.textContent = "";
  result.classList.add("hidden");
  submitButton.disabled = true;
  submitButton.textContent = "در حال ساخت...";

  try {
    const response = await fetch("/api/urls", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ originalUrl: input.value })
    });
    const data = await response.json();

    if (!response.ok) throw new Error(data.error || "ساخت لینک ناموفق بود.");

    shortLink.href = data.shortUrl;
    shortLink.textContent = data.shortUrl;
    result.classList.remove("hidden");
    input.value = "";
    await loadUrls();
  } catch (error) {
    message.textContent = error.message;
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "کوتاه کن";
  }
});

copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(shortLink.href);
    copyButton.textContent = "کپی شد ✓";
    setTimeout(() => { copyButton.textContent = "کپی لینک"; }, 1600);
  } catch {
    message.textContent = "کپی خودکار ممکن نیست؛ لینک را دستی کپی کنید.";
  }
});

async function loadUrls() {
  linksList.innerHTML = '<p class="empty-state">در حال بارگذاری...</p>';
  try {
    const response = await fetch("/api/urls");
    if (!response.ok) throw new Error("دریافت لینک‌ها ناموفق بود.");
    const urls = await response.json();

    if (urls.length === 0) {
      linksList.innerHTML = '<p class="empty-state">هنوز لینکی نساخته‌ای.</p>';
      return;
    }

    linksList.innerHTML = "";
    urls.slice().reverse().forEach((item) => {
      const row = document.createElement("article");
      row.className = "link-item";

      const info = document.createElement("div");
      info.className = "link-info";

      const anchor = document.createElement("a");
      anchor.href = item.shortUrl;
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      anchor.textContent = item.shortUrl;

      const original = document.createElement("div");
      original.className = "original-url";
      original.textContent = item.originalUrl;

      const stats = document.createElement("span");
      stats.className = "stats";
      stats.textContent = `${item.clicks} کلیک`;

      info.append(anchor, original);
      row.append(info, stats);
      linksList.append(row);
    });
  } catch (error) {
    linksList.innerHTML = `<p class="empty-state">${error.message}</p>`;
  }
}

refreshButton.addEventListener("click", loadUrls);
loadUrls();