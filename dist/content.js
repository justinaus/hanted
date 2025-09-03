// content.js - 원티드 공고 숨기기

let hiddenJobs = [];
let dimmedJobs = [];

// 저장된 데이터 로드
chrome.storage.local.get(['hiddenJobs', 'dimmedJobs'], function(result) {
  hiddenJobs = result.hiddenJobs || [];
  dimmedJobs = result.dimmedJobs || [];
  hideJobs();
  dimJobs();
  addButtons();
});

// 공고 투명도 조절
function dimJob(jobId) {
  if (!dimmedJobs.includes(jobId)) {
    dimmedJobs.push(jobId);
    chrome.storage.local.set({dimmedJobs: dimmedJobs});
  }
  dimJobs();
}

// 투명도 적용
function dimJobs() {
  document.querySelectorAll('[data-cy="job-card"]').forEach(card => {
    const link = card.querySelector('a[href*="/wd/"]');
    if (link) {
      const jobId = link.href.match(/\/wd\/(\d+)/)?.[1];
      if (jobId && dimmedJobs.includes(jobId)) {
        card.style.opacity = '0.6';
      }
    }
  });
}
// 공고 숨기기
function hideJob(jobId) {
  if (!hiddenJobs.includes(jobId)) {
    hiddenJobs.push(jobId);
    chrome.storage.local.set({hiddenJobs: hiddenJobs});
  }
  hideJobs();
}

// 숨겨진 공고들 DOM에서 제거
function hideJobs() {
  document.querySelectorAll('[data-cy="job-card"]').forEach(card => {
    const link = card.querySelector('a[href*="/wd/"]');
    if (link) {
      const jobId = link.href.match(/\/wd\/(\d+)/)?.[1];
      if (jobId && hiddenJobs.includes(jobId)) {
        // card.style.display = 'none';
        card.style.opacity = '0.2';
      }
    }
  });
}

// 버튼 추가
function addButtons() {
  document.querySelectorAll('[data-cy="job-card"]').forEach(card => {
    if (card.querySelector('.hide-btn')) return;
    
    const link = card.querySelector('a[href*="/wd/"]');
    if (!link) return;
    
    const jobId = link.href.match(/\/wd\/(\d+)/)?.[1];
    if (!jobId || hiddenJobs.includes(jobId)) return;
    
    // 숨기기 버튼
    const hideBtn = document.createElement('button');
    hideBtn.innerHTML = '❌';
    hideBtn.className = 'hide-btn';
    hideBtn.style.cssText = `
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
    
    hideBtn.onclick = (e) => {
      e.stopPropagation();
      hideJob(jobId);
    };
    
    // 투명도 버튼
    const dimBtn = document.createElement('button');
    dimBtn.innerHTML = '🔺';
    dimBtn.className = 'dim-btn';
    dimBtn.style.cssText = `
      position: absolute;
      top: 10px;
      right: 75px;
      background: white;
      border: 1px solid #ccc;
      border-radius: 4px;
      width: 30px;
      height: 30px;
      cursor: pointer;
      z-index: 999;
    `;
    
    dimBtn.onclick = (e) => {
      e.stopPropagation();
      dimJob(jobId);
    };
    
    card.style.position = 'relative';
    card.appendChild(hideBtn);
    card.appendChild(dimBtn);
  });
}

// 새로운 공고 로드 감지
const observer = new MutationObserver(() => {
  setTimeout(() => {
    hideJobs();
    dimJobs();
    addButtons();
  }, 500);
});

observer.observe(document.body, {childList: true, subtree: true});