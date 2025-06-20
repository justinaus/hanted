// content.js - 원티드 공고 숨기기

let hiddenJobs = [];

// 숨겨진 공고 목록 로드
chrome.storage.local.get(["hiddenJobs"], function (result) {
  hiddenJobs = result.hiddenJobs || [];
  hideJobs();
  addButtons();
});

// 공고 숨기기
function hideJob(jobId) {
  if (!hiddenJobs.includes(jobId)) {
    hiddenJobs.push(jobId);
    chrome.storage.local.set({ hiddenJobs: hiddenJobs });
  }
  hideJobs();
}

// 숨겨진 공고들 DOM에서 제거
function hideJobs() {
  document.querySelectorAll('[data-cy="job-card"]').forEach((card) => {
    const link = card.querySelector('a[href*="/wd/"]');
    if (link) {
      const jobId = link.href.match(/\/wd\/(\d+)/)?.[1];
      if (jobId && hiddenJobs.includes(jobId)) {
        card.style.display = "none";
      }
    }
  });
}

// 숨기기 버튼 추가
function addButtons() {
  document.querySelectorAll('[data-cy="job-card"]').forEach((card) => {
    if (card.querySelector(".hide-btn")) return;

    const link = card.querySelector('a[href*="/wd/"]');
    if (!link) return;

    const jobId = link.href.match(/\/wd\/(\d+)/)?.[1];
    if (!jobId || hiddenJobs.includes(jobId)) return;

    const btn = document.createElement("button");
    btn.innerHTML = "❌";
    btn.className = "hide-btn";
    btn.style.cssText = `
      position: absolute;
      top: 10px;
      right: 40px;
      background: white;
      border: 1px solid #ccc;
      border-radius: 4px;
      width: 30px;
      height: 30px;
      cursor: pointer;
      z-index: 999;
    `;

    btn.onclick = (e) => {
      e.stopPropagation();
      hideJob(jobId);
    };

    card.style.position = "relative";
    card.appendChild(btn);
  });
}

// 새로운 공고 로드 감지
const observer = new MutationObserver(() => {
  setTimeout(() => {
    hideJobs();
    addButtons();
  }, 500);
});

observer.observe(document.body, { childList: true, subtree: true });
