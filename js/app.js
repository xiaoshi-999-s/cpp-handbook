// C++ 极简黑白学习手册主引擎：三级大框折叠目录、计划书圆圈划除、可展开已复习层级清单、章节一键全标/取消、可折叠编译器代码、一键挖空练习与自测题
(function () {
  const BOOK = window.CPP_BOOK;
  const FMT = window.CPP_FMT;

  const STORAGE_DONE = 'cpp_book_done_v2';
  const STORAGE_SIDEBAR = 'cpp_book_sidebar_hidden_v2';

  const state = {
    route: 'home',
    topicId: null,
    doneSet: new Set(),
    openChapters: new Set(['ch1']),
    openSections: new Set(['s1-1']),
    sidebarHidden: false,
    globalCloze: false,
    // 已复习计划清单抽屉状态（仅展示已复习的知识点，按 大章节 -> 子章节 折叠收纳）
    reviewedDrawerOpen: false,
    homeReviewedOpen: false,
    revOpenCh: new Set(),
    revOpenSec: new Set(),
    installPromptEvent: null
  };

  function isDrawerViewport() {
    return window.innerWidth <= 1023;
  }

  function loadState() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_DONE) || '[]');
      if (Array.isArray(raw)) raw.forEach(id => state.doneSet.add(id));
    } catch (e) {}
    try {
      const saved = localStorage.getItem(STORAGE_SIDEBAR);
      // 手机与竖屏平板默认先收起抽屉，避免遮挡阅读画布；桌面宽屏默认展开
      if (isDrawerViewport()) {
        state.sidebarHidden = true;
      } else {
        state.sidebarHidden = saved === '1';
      }
    } catch (e) {
      state.sidebarHidden = isDrawerViewport();
    }
  }

  function saveDone() {
    try {
      localStorage.setItem(STORAGE_DONE, JSON.stringify(Array.from(state.doneSet)));
    } catch (e) {}
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function copyCode(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast('程序代码已复制')).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('程序代码已复制');
    } catch (e) {
      showToast('请手动选中复制');
    }
    document.body.removeChild(ta);
  }

  function applySidebarVisibility() {
    const ws = document.getElementById('workspace');
    const txt = document.getElementById('sidebar-toggle-text');
    if (!ws) return;
    ws.classList.toggle('sidebar-hidden', state.sidebarHidden);
    if (txt) txt.textContent = state.sidebarHidden ? '展开目录' : '隐藏目录';
  }

  function getChapterTopicIds(ch) {
    const ids = [];
    for (const sec of ch.sections) {
      if (sec.isLeaf) ids.push(sec.topic.id);
      else for (const t of sec.topics) ids.push(t.id);
    }
    return ids;
  }

  function countChapterProgress(ch) {
    const ids = getChapterTopicIds(ch);
    let done = 0;
    for (const id of ids) if (state.doneSet.has(id)) done++;
    return { done, total: ids.length };
  }

  function toggleDone(topicId) {
    if (state.doneSet.has(topicId)) state.doneSet.delete(topicId);
    else state.doneSet.add(topicId);
    saveDone();
    refreshAllProgressUI();
  }

  // 一键标注整章全部复习完成 / 一键取消整章全部复习标注
  function markChapterBatch(chId, markDone) {
    const ch = BOOK.chapters.find(c => c.id === chId);
    if (!ch) return;
    const ids = getChapterTopicIds(ch);
    for (const id of ids) {
      if (markDone) state.doneSet.add(id);
      else state.doneSet.delete(id);
    }
    saveDone();
    refreshAllProgressUI();
    showToast(markDone
      ? `已一键标注「${ch.title}」全部 ${ids.length} 个知识点复习完成`
      : `已取消「${ch.title}」的全部复习标注`);
  }

  function refreshAllProgressUI() {
    renderSidebar();
    renderReviewedDrawer();

    // 同步主页面中已显示的勾选状态（首页或知识点页）
    if (state.route === 'home') {
      const wrap = document.getElementById('content-wrap');
      if (wrap) renderHome(wrap, false);
    } else if (state.route === 'topic' && state.topicId) {
      const pageDoneBtn = document.getElementById('btn-page-done');
      if (pageDoneBtn) {
        const nowDone = state.doneSet.has(state.topicId);
        pageDoneBtn.textContent = nowDone ? '✓ 已完成复习' : '○ 标记复习完成';
        pageDoneBtn.classList.toggle('active-ink', nowDone);
      }
      syncMobileBottomBar();
    }
  }

  // 构建“仅展示已复习知识点”的层级 HTML（严格收纳在 大章节 -> 子章节 中，防止展开过于复杂）
  function buildReviewedTreeHtml(prefix) {
    const groups = [];
    for (const ch of BOOK.chapters) {
      const secItems = [];
      let chDoneCount = 0;
      for (const sec of ch.sections) {
        if (sec.isLeaf) {
          if (state.doneSet.has(sec.topic.id)) {
            chDoneCount++;
            secItems.push({ sec, topics: [sec.topic], isLeaf: true });
          }
        } else {
          const doneTopics = sec.topics.filter(t => state.doneSet.has(t.id));
          if (doneTopics.length) {
            chDoneCount += doneTopics.length;
            secItems.push({ sec, topics: doneTopics, isLeaf: false });
          }
        }
      }
      if (chDoneCount > 0) {
        groups.push({ ch, chDoneCount, secItems });
      }
    }

    if (!groups.length) {
      return `<div class="reviewed-empty">还没有已复习的知识点～<br/>点击目录方框右侧的小圆圈 ○ 即可打勾划掉并收纳到这里！</div>`;
    }

    let html = '';
    for (const g of groups) {
      const chKey = `${prefix}:${g.ch.id}`;
      const chOpen = state.revOpenCh.has(chKey);
      html += `<div class="rev-ch-group">
        <button class="rev-ch-btn" type="button" data-rev-ch="${chKey}">
          <span>${chOpen ? '▾' : '▸'} ${FMT.escapeHtml(g.ch.title)}</span>
          <span class="tree-count-pill">已复习 ${g.chDoneCount}</span>
        </button>`;

      if (chOpen) {
        for (const item of g.secItems) {
          if (item.isLeaf) {
            const t = item.topics[0];
            html += `<div class="rev-sec-group">
              <div class="rev-topic-item" data-rev-nav="${t.id}">
                <span>✓ ${FMT.escapeHtml((t.num ? t.num + ' ' : '') + t.title)}</span>
                <button class="ch-batch-btn" type="button" data-rev-uncheck="${t.id}" title="取消复习标注">取消</button>
              </div>
            </div>`;
          } else {
            const secKey = `${prefix}:${item.sec.id}`;
            const secOpen = state.revOpenSec.has(secKey);
            html += `<div class="rev-sec-group">
              <button class="rev-sec-btn" type="button" data-rev-sec="${secKey}">
                <span>${secOpen ? '▾' : '▸'} ${FMT.escapeHtml(item.sec.num)} ${FMT.escapeHtml(item.sec.title)}</span>
                <span class="tree-count-pill">${item.topics.length}</span>
              </button>`;
            if (secOpen) {
              html += `<div class="rev-topic-list">
                ${item.topics.map(t => `<div class="rev-topic-item" data-rev-nav="${t.id}">
                  <span>✓ ${FMT.escapeHtml(t.num)} ${FMT.escapeHtml(t.title)}</span>
                  <button class="ch-batch-btn" type="button" data-rev-uncheck="${t.id}" title="取消复习标注">取消</button>
                </div>`).join('')}
              </div>`;
            }
            html += `</div>`;
          }
        }
      }
      html += `</div>`;
    }
    return html;
  }

  function bindReviewedTreeEvents(container, rerenderFn) {
    container.querySelectorAll('[data-rev-ch]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.revCh;
        if (state.revOpenCh.has(k)) state.revOpenCh.delete(k);
        else state.revOpenCh.add(k);
        rerenderFn();
      });
    });
    container.querySelectorAll('[data-rev-sec]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.revSec;
        if (state.revOpenSec.has(k)) state.revOpenSec.delete(k);
        else state.revOpenSec.add(k);
        rerenderFn();
      });
    });
    container.querySelectorAll('[data-rev-uncheck]').forEach(btn => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        toggleDone(btn.dataset.revUncheck);
      });
    });
    container.querySelectorAll('[data-rev-nav]').forEach(item => {
      item.addEventListener('click', () => {
        window.location.hash = `#/topic/${item.dataset.revNav}`;
        if (isDrawerViewport()) {
          state.sidebarHidden = true;
          applySidebarVisibility();
        }
      });
    });
  }

  // 渲染左侧边栏顶部的“已复习清单”抽屉
  function renderReviewedDrawer() {
    const drawer = document.getElementById('reviewed-drawer');
    const body = document.getElementById('reviewed-drawer-body');
    const progBtn = document.getElementById('sidebar-progress');
    if (progBtn) {
      progBtn.textContent = `${state.doneSet.size} / ${BOOK.topicOrder.length} 已复习 ${state.reviewedDrawerOpen ? '▴' : '▾'}`;
      progBtn.classList.toggle('is-open', state.reviewedDrawerOpen);
    }
    if (!drawer || !body) return;
    drawer.classList.toggle('open', state.reviewedDrawerOpen);
    drawer.setAttribute('aria-hidden', state.reviewedDrawerOpen ? 'false' : 'true');
    if (!state.reviewedDrawerOpen) return;

    body.innerHTML = `
      <div class="reviewed-drawer-head">
        <span>已复习清单（按章节→子章节收纳）</span>
        <button class="ch-batch-btn" type="button" id="btn-close-rev-drawer">收起</button>
      </div>
      ${buildReviewedTreeHtml('sb')}
    `;
    body.querySelector('#btn-close-rev-drawer')?.addEventListener('click', () => {
      state.reviewedDrawerOpen = false;
      renderReviewedDrawer();
    });
    bindReviewedTreeEvents(body, renderReviewedDrawer);
  }

  // 渲染左侧三级大框折叠目录（每个大章节右侧带 一键全标 / 一键取消）
  function renderSidebar() {
    const tree = document.getElementById('sidebar-tree');
    const progBtn = document.getElementById('sidebar-progress');
    if (progBtn) {
      progBtn.textContent = `${state.doneSet.size} / ${BOOK.topicOrder.length} 已复习 ${state.reviewedDrawerOpen ? '▴' : '▾'}`;
      progBtn.classList.toggle('is-open', state.reviewedDrawerOpen);
    }
    if (!tree) return;

    let html = '';
    for (const ch of BOOK.chapters) {
      const chOpen = state.openChapters.has(ch.id);
      const { done, total } = countChapterProgress(ch);
      const allDone = done === total && total > 0;
      const noneDone = done === 0;

      html += `<div class="tree-chapter">
        <div class="tree-ch-box ${chOpen ? 'is-open' : ''}" role="button" tabindex="0" data-toggle-ch="${ch.id}">
          <span class="tree-ch-left">
            <span class="tree-arrow">▶</span>
            <span>${FMT.escapeHtml(ch.title)}</span>
          </span>
          <span class="ch-right-controls">
            <span class="tree-count-pill">${done}/${total}</span>
            <button class="ch-batch-btn ${allDone ? 'is-muted' : ''}" type="button" data-ch-mark-all="${ch.id}" title="一键标注本章全部知识点复习完成">全标</button>
            <button class="ch-batch-btn ${noneDone ? 'is-muted' : ''}" type="button" data-ch-clear-all="${ch.id}" title="一键取消本章全部复习标注">取消</button>
          </span>
        </div>
        <div class="tree-children ${chOpen ? 'open' : ''}">
          <div class="tree-children-inner">`;

      for (const sec of ch.sections) {
        if (sec.isLeaf) {
          const t = sec.topic;
          const isDone = state.doneSet.has(t.id);
          const isActive = state.route === 'topic' && state.topicId === t.id;
          const displayTitle = `${sec.num ? sec.num + ' ' : ''}${sec.title}`;
          html += `<div class="tree-section">
            <div class="tree-sec-box ${isActive ? 'is-active' : ''} ${isDone ? 'is-done' : ''}" data-nav-topic="${t.id}" data-done-card="${t.id}" style="display:flex;align-items:center;justify-content:space-between;background:${isActive ? '#ebebea' : ''};">
              <span class="tree-topic-link" style="font-size:14px;font-weight:700;">
                <span class="topic-label-text">${FMT.escapeHtml(displayTitle)}</span>
              </span>
              <button class="plan-circle ${isDone ? 'checked' : ''}" type="button" data-done-circle="${t.id}" title="点击标记/取消复习完成" aria-label="标记复习完成">${isDone ? '✓' : ''}</button>
            </div>
          </div>`;
        } else {
          const secOpen = state.openSections.has(sec.id);
          html += `<div class="tree-section">
            <button class="tree-sec-box ${secOpen ? 'is-open' : ''}" type="button" data-toggle-sec="${sec.id}">
              <span class="tree-sec-left">
                <span class="tree-arrow">▶</span>
                <span>${FMT.escapeHtml(sec.num)} ${FMT.escapeHtml(sec.title)}</span>
              </span>
            </button>
            <div class="tree-children ${secOpen ? 'open' : ''}">
              <div class="tree-children-inner">
                <div class="tree-topics-list">`;

          for (const t of sec.topics) {
            const isDone = state.doneSet.has(t.id);
            const isActive = state.route === 'topic' && state.topicId === t.id;
            html += `<div class="tree-topic-box ${isActive ? 'is-active' : ''} ${isDone ? 'is-done' : ''}" data-nav-topic="${t.id}" data-done-card="${t.id}">
              <span class="tree-topic-link">
                <span class="topic-label-text">${FMT.escapeHtml(t.num)} ${FMT.escapeHtml(t.title)}</span>
              </span>
              <button class="plan-circle ${isDone ? 'checked' : ''}" type="button" data-done-circle="${t.id}" title="点击标记/取消复习完成" aria-label="标记复习完成">${isDone ? '✓' : ''}</button>
            </div>`;
          }

          html += `</div></div></div></div>`;
        }
      }

      html += `</div></div></div>`;
    }

    tree.innerHTML = html;

    tree.querySelectorAll('[data-toggle-ch]').forEach(box => {
      box.addEventListener('click', () => {
        const id = box.dataset.toggleCh;
        if (state.openChapters.has(id)) state.openChapters.delete(id);
        else state.openChapters.add(id);
        renderSidebar();
      });
    });

    tree.querySelectorAll('[data-ch-mark-all]').forEach(btn => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        markChapterBatch(btn.dataset.chMarkAll, true);
      });
    });

    tree.querySelectorAll('[data-ch-clear-all]').forEach(btn => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        markChapterBatch(btn.dataset.chClearAll, false);
      });
    });

    tree.querySelectorAll('[data-toggle-sec]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.toggleSec;
        if (state.openSections.has(id)) state.openSections.delete(id);
        else state.openSections.add(id);
        renderSidebar();
      });
    });

    tree.querySelectorAll('[data-done-circle]').forEach(btn => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        toggleDone(btn.dataset.doneCircle);
      });
    });

    tree.querySelectorAll('[data-nav-topic]').forEach(box => {
      box.addEventListener('click', () => {
        window.location.hash = `#/topic/${box.dataset.navTopic}`;
        if (isDrawerViewport()) {
          state.sidebarHidden = true;
          applySidebarVisibility();
        }
      });
    });
  }

  // 渲染首页（包含可展开的“已复习计划统计”及每章右侧“一键全标 / 一键取消”）
  function renderHome(wrap, animate = true) {
    const total = BOOK.topicOrder.length;
    const done = state.doneSet.size;

    let cardsHtml = '';
    for (const ch of BOOK.chapters) {
      const p = countChapterProgress(ch);
      const allDone = p.done === p.total && p.total > 0;
      const noneDone = p.done === 0;
      let secsHtml = '';
      for (const sec of ch.sections) {
        if (sec.isLeaf) {
          const t = sec.topic;
          const isDone = state.doneSet.has(t.id);
          secsHtml += `<div class="home-sec-block">
            <div class="home-topic-chips">
              <div class="home-topic-card ${isDone ? 'is-done' : ''}" data-home-nav="${t.id}" data-done-card="${t.id}">
                <span class="topic-label-text">${FMT.escapeHtml((sec.num ? sec.num + ' ' : '') + sec.title)}</span>
                <button class="plan-circle ${isDone ? 'checked' : ''}" type="button" data-home-circle="${t.id}" title="标记复习完成">${isDone ? '✓' : ''}</button>
              </div>
            </div>
          </div>`;
        } else {
          secsHtml += `<div class="home-sec-block">
            <div class="home-sec-name">${FMT.escapeHtml(sec.num)} ${FMT.escapeHtml(sec.title)}</div>
            <div class="home-topic-chips">
              ${sec.topics.map(t => {
                const isDone = state.doneSet.has(t.id);
                return `<div class="home-topic-card ${isDone ? 'is-done' : ''}" data-home-nav="${t.id}" data-done-card="${t.id}">
                  <span class="topic-label-text">${FMT.escapeHtml(t.num)} ${FMT.escapeHtml(t.title)}</span>
                  <button class="plan-circle ${isDone ? 'checked' : ''}" type="button" data-home-circle="${t.id}" title="标记复习完成">${isDone ? '✓' : ''}</button>
                </div>`;
              }).join('')}
            </div>
          </div>`;
        }
      }

      cardsHtml += `<article class="home-chapter-card">
        <div class="home-ch-head">
          <h2 class="home-ch-title">${FMT.escapeHtml(ch.title)}</h2>
          <div class="home-ch-actions">
            <span class="tree-count-pill">${p.done}/${p.total}</span>
            <button class="ch-batch-btn ${allDone ? 'is-muted' : ''}" type="button" data-home-mark-all="${ch.id}" title="一键标注本章全部完成">一键全标</button>
            <button class="ch-batch-btn ${noneDone ? 'is-muted' : ''}" type="button" data-home-clear-all="${ch.id}" title="一键取消本章复习标注">一键取消</button>
          </div>
        </div>
        <p class="home-ch-desc">${FMT.escapeHtml(ch.desc || '')}</p>
        ${secsHtml}
      </article>`;
    }

    wrap.innerHTML = `<div class="${animate ? 'page-animate' : ''}">
      <section class="home-hero">
        <span class="home-eyebrow">C++ 教材同步学习手册</span>
        <h1>简洁专注 · 像翻笔记计划书一样复习 C++</h1>
        <p>全站严格按照你的教材目录（第 1 章至第 16 章及附录 A）分章组织。点击右侧小圆圈即可划掉已复习知识点，点击下方<strong>复习进度按钮</strong>可按「章节 → 子章节」展开只看已复习清单；每章右侧均支持<strong>一键全标 / 一键取消</strong>。</p>
        <div class="home-stats-row">
          <span class="stat-pill">共 ${BOOK.chapters.length} 个章节模块</span>
          <span class="stat-pill">共 ${total} 个细化知识点</span>
          <button class="stat-pill-btn ${state.homeReviewedOpen ? 'is-open' : ''}" id="btn-home-reviewed" type="button" title="点击按章节→子章节展开查看已复习的知识点">
            已复习 ${done} / ${total} 个知识点 ${state.homeReviewedOpen ? '▴ 收起清单' : '▾ 展开已复习'}
          </button>
          ${state.installPromptEvent ? `<button class="stat-pill-btn" id="btn-pwa-install" type="button">⬇ 安装到桌面 / 离线 App</button>` : ''}
        </div>
        <div class="home-reviewed-panel ${state.homeReviewedOpen ? 'open' : ''}" id="home-reviewed-panel">
          ${state.homeReviewedOpen ? buildReviewedTreeHtml('hm') : ''}
        </div>
      </section>

      <section class="home-chapter-grid">
        ${cardsHtml}
      </section>
    </div>`;

    const homeRevBtn = wrap.querySelector('#btn-home-reviewed');
    const homeRevPanel = wrap.querySelector('#home-reviewed-panel');
    const pwaInstallBtn = wrap.querySelector('#btn-pwa-install');
    if (pwaInstallBtn && state.installPromptEvent) {
      pwaInstallBtn.addEventListener('click', async () => {
        const promptEv = state.installPromptEvent;
        state.installPromptEvent = null;
        promptEv.prompt();
        try { await promptEv.userChoice; } catch (e) {}
        renderHome(wrap, false);
      });
    }
    if (homeRevBtn) {
      homeRevBtn.addEventListener('click', () => {
        state.homeReviewedOpen = !state.homeReviewedOpen;
        renderHome(wrap, false);
      });
    }
    if (homeRevPanel && state.homeReviewedOpen) {
      bindReviewedTreeEvents(homeRevPanel, () => renderHome(wrap, false));
    }

    wrap.querySelectorAll('[data-home-mark-all]').forEach(btn => {
      btn.addEventListener('click', () => markChapterBatch(btn.dataset.homeMarkAll, true));
    });
    wrap.querySelectorAll('[data-home-clear-all]').forEach(btn => {
      btn.addEventListener('click', () => markChapterBatch(btn.dataset.homeClearAll, false));
    });

    wrap.querySelectorAll('[data-home-circle]').forEach(btn => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        toggleDone(btn.dataset.homeCircle);
      });
    });

    wrap.querySelectorAll('[data-home-nav]').forEach(card => {
      card.addEventListener('click', () => {
        window.location.hash = `#/topic/${card.dataset.homeNav}`;
      });
    });
  }

  // 生成可折叠的编译器彩色代码块 HTML
  function renderIdeCardHtml(prog, copyId, startCollapsed) {
    const tagHtml = prog.tag ? `<span class="extra-prog-tag">${FMT.escapeHtml(prog.tag)}</span>` : '';
    return `<section class="ide-card ${startCollapsed ? 'is-collapsed' : ''}" data-ide-card>
      <div class="ide-header" data-ide-toggle>
        <div class="ide-title-group">
          <span class="ide-fold-arrow" aria-hidden="true">▶</span>
          <span class="ide-dots" aria-hidden="true">
            <span class="ide-dot"></span><span class="ide-dot"></span><span class="ide-dot"></span>
          </span>
          ${tagHtml}
          <span class="ide-filename">${FMT.escapeHtml(prog.title || 'example.cpp')}</span>
        </div>
        <div class="ide-header-actions">
          <span class="ide-copy-btn" data-ide-fold-label>${startCollapsed ? '展开代码' : '收起代码'}</span>
          <button class="ide-copy-btn" type="button" data-copy-code="${copyId}">复制</button>
        </div>
      </div>
      <div class="ide-body-collapse">
        <div class="ide-body-inner">
          ${prog.desc ? `<div class="ide-desc">${FMT.renderText(prog.desc)}</div>` : ''}
          <div class="ide-code-scroll">
            <pre class="ide-pre">${FMT.renderCodeLines(prog.code)}</pre>
          </div>
          ${prog.output ? `<div class="ide-output">
            <div class="ide-output-label">运行输出 (Console)</div>
            <pre class="ide-output-pre">${FMT.escapeHtml(prog.output)}</pre>
          </div>` : ''}
        </div>
      </div>
    </section>`;
  }

  // 渲染单个知识点页面
  function renderTopic(wrap, topicId) {
    const t = BOOK.topicMap[topicId];
    if (!t) {
      renderHome(wrap);
      return;
    }

    state.globalCloze = false;
    updateGlobalClozeBtn();

    const isDone = state.doneSet.has(t.id);
    const idx = BOOK.topicOrder.indexOf(t.id);
    const prevT = idx > 0 ? BOOK.topicMap[BOOK.topicOrder[idx - 1]] : null;
    const nextT = idx < BOOK.topicOrder.length - 1 ? BOOK.topicMap[BOOK.topicOrder[idx + 1]] : null;

    // 收集本页全部代码供复制按钮按 key 读取
    const codeStore = Object.create(null);

    // 1. 核心知识点
    let pointsBody = '';
    const bullets = [];
    const flushBullets = () => {
      if (!bullets.length) return;
      pointsBody += `<ul class="note-list">${bullets.map(b => `<li>${FMT.renderText(b)}</li>`).join('')}</ul>`;
      bullets.length = 0;
    };
    for (const item of t.points) {
      if (typeof item === 'string') {
        bullets.push(item);
      } else if (item && item.table) {
        flushBullets();
        pointsBody += `<div class="simple-table-wrap"><table class="simple-table">
          <thead><tr>${item.table.headers.map(h => `<th>${FMT.renderText(h)}</th>`).join('')}</tr></thead>
          <tbody>${item.table.rows.map(r => `<tr>${r.map(c => `<td>${FMT.renderText(c)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table></div>`;
      }
    }
    flushBullets();

    // 2. 主程序块（默认展开，支持点击标题栏折叠）
    let progHtml = '';
    if (t.program && t.program.code) {
      codeStore['main'] = t.program.code;
      progHtml = renderIdeCardHtml(t.program, 'main', false);
    }

    // 2.5 扩展重要方法/经典算法程序组（默认折叠收纳，点击平滑展开）
    let extraProgsHtml = '';
    if (t.extraPrograms && t.extraPrograms.length) {
      const itemsHtml = t.extraPrograms.map((ep, ei) => {
        const key = `extra_${ei}`;
        codeStore[key] = ep.code;
        return renderIdeCardHtml(ep, key, true);
      }).join('');
      extraProgsHtml = `<section class="extra-progs-card">
        <div class="note-card-head">
          <h2 class="note-card-title"><span class="card-num-badge">程</span>重要算法与实战程序拓展（共 ${t.extraPrograms.length} 个 · 点击展开）</h2>
          <button class="cartoon-btn small" type="button" id="btn-toggle-all-extra">全部展开</button>
        </div>
        <div class="extra-progs-list">${itemsHtml}</div>
      </section>`;
    }

    // 3. 特殊语句用法与典型易混区别
    let distHtml = '';
    if (t.distinctions && t.distinctions.length) {
      distHtml = `<section class="note-card" data-cloze-card="dist">
        <div class="note-card-head">
          <h2 class="note-card-title"><span class="card-num-badge">辨</span>特殊语句用法与典型易混区别</h2>
          <button class="cartoon-btn small" type="button" data-card-cloze="dist">遮挡本卡重点</button>
        </div>
        <div class="cloze-hint-bar">挖空练习中：点击任意黑色遮挡块可逐个揭晓答案，再次点击重新隐藏。</div>
        <div class="distinction-list">
          ${t.distinctions.map(d => `<div class="distinction-item">
            <div class="distinction-head">
              <span class="distinction-tag">${FMT.escapeHtml(d[0])}</span>
              <span>${FMT.renderText(d[1])}</span>
            </div>
            <div class="distinction-body">${FMT.renderText(d[2])}</div>
          </div>`).join('')}
        </div>
      </section>`;
    }

    // 4. 经典易错题与自测题
    let quizHtml = '';
    if (t.quizzes && t.quizzes.length) {
      const letters = ['A', 'B', 'C', 'D'];
      quizHtml = `<section class="note-card">
        <div class="note-card-head">
          <h2 class="note-card-title"><span class="card-num-badge">练</span>经典易错题与辅助自测</h2>
          <button class="cartoon-btn small" type="button" id="btn-reset-quiz">重置做题</button>
        </div>
        <div class="quiz-list">
          ${t.quizzes.map((q, qi) => `<div class="quiz-card" data-quiz-idx="${qi}">
            <div class="quiz-q">${qi + 1}. ${FMT.renderText(q.q)}</div>
            ${q.code ? `<pre class="quiz-code-snippet">${FMT.highlightCpp(q.code)}</pre>` : ''}
            <div class="quiz-options">
              ${q.opts.map((opt, oi) => `<button class="quiz-opt" type="button" data-q="${qi}" data-opt="${oi}">
                <span class="quiz-opt-letter">${letters[oi] || oi + 1}</span>
                <span>${FMT.renderText(opt)}</span>
              </button>`).join('')}
            </div>
            <div class="quiz-explain" data-exp="${qi}">
              <strong>解析：</strong>${FMT.renderText(q.exp)}
            </div>
          </div>`).join('')}
        </div>
      </section>`;
    }

    wrap.innerHTML = `<div class="page-animate">
      <header class="topic-header-card">
        <div class="topic-path">${FMT.escapeHtml(t.chapterTitle)} &nbsp;/&nbsp; ${FMT.escapeHtml(t.sectionTitle)}</div>
        <div class="topic-title-row">
          <h1 class="topic-title">${FMT.escapeHtml((t.num ? t.num + ' ' : '') + t.title)}</h1>
          <button class="cartoon-btn small ${isDone ? 'active-ink' : ''}" type="button" id="btn-page-done">
            ${isDone ? '✓ 已完成复习' : '○ 标记复习完成'}
          </button>
        </div>
        <p class="topic-summary">${FMT.renderText(t.summary)}</p>
      </header>

      <section class="note-card" data-cloze-card="core">
        <div class="note-card-head">
          <h2 class="note-card-title"><span class="card-num-badge">记</span>核心知识点与主要用法</h2>
          <button class="cartoon-btn small" type="button" data-card-cloze="core">遮挡本卡重点</button>
        </div>
        <div class="cloze-hint-bar">挖空练习中：点击任意黑色遮挡块可单独翻开验证记忆，再次点击可重新遮住。</div>
        ${pointsBody}
      </section>

      ${progHtml}
      ${extraProgsHtml}
      ${distHtml}
      ${quizHtml}

      <nav class="topic-footer-nav" aria-label="章节顺序翻页">
        ${prevT ? `<a href="#/topic/${prevT.id}" class="footer-nav-card">
          <span class="footer-nav-dir">← 上一个知识点</span>
          <span class="footer-nav-title">${FMT.escapeHtml((prevT.num ? prevT.num + ' ' : '') + prevT.title)}</span>
        </a>` : '<div></div>'}
        ${nextT ? `<a href="#/topic/${nextT.id}" class="footer-nav-card next">
          <span class="footer-nav-dir">下一个知识点 →</span>
          <span class="footer-nav-title">${FMT.escapeHtml((nextT.num ? nextT.num + ' ' : '') + nextT.title)}</span>
        </a>` : '<div></div>'}
      </nav>
    </div>`;

    // 绑定所有代码块折叠切换
    wrap.querySelectorAll('[data-ide-toggle]').forEach(head => {
      head.addEventListener('click', () => {
        const card = head.closest('[data-ide-card]');
        if (!card) return;
        const collapsed = card.classList.toggle('is-collapsed');
        const lbl = head.querySelector('[data-ide-fold-label]');
        if (lbl) lbl.textContent = collapsed ? '展开代码' : '收起代码';
      });
    });

    // 绑定拓展程序组“全部展开 / 全部收起”
    const toggleAllExtra = wrap.querySelector('#btn-toggle-all-extra');
    if (toggleAllExtra) {
      toggleAllExtra.addEventListener('click', () => {
        const cards = Array.from(wrap.querySelectorAll('.extra-progs-list [data-ide-card]'));
        const anyCollapsed = cards.some(c => c.classList.contains('is-collapsed'));
        cards.forEach(c => {
          c.classList.toggle('is-collapsed', !anyCollapsed);
          const lbl = c.querySelector('[data-ide-fold-label]');
          if (lbl) lbl.textContent = anyCollapsed ? '收起代码' : '展开代码';
        });
        toggleAllExtra.textContent = anyCollapsed ? '全部收起' : '全部展开';
      });
    }

    // 绑定所有复制代码按钮（阻止冒泡，不触发折叠）
    wrap.querySelectorAll('[data-copy-code]').forEach(btn => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const code = codeStore[btn.dataset.copyCode];
        if (code) copyCode(code);
      });
    });

    // 绑定页头完成标记
    const pageDoneBtn = document.getElementById('btn-page-done');
    if (pageDoneBtn) {
      pageDoneBtn.addEventListener('click', () => toggleDone(t.id));
    }

    // 绑定单卡一键挖空
    wrap.querySelectorAll('[data-card-cloze]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.cardCloze;
        const card = wrap.querySelector(`[data-cloze-card="${key}"]`);
        if (!card) return;
        const turningOn = !card.classList.contains('cloze-on');
        card.classList.toggle('cloze-on', turningOn);
        card.querySelectorAll('.key-term').forEach(el => el.classList.remove('revealed'));
        btn.textContent = turningOn ? '显示本卡重点' : '遮挡本卡重点';
        btn.classList.toggle('active-ink', turningOn);
      });
    });

    // 绑定点击单个遮挡重点块翻开/重新遮住
    wrap.querySelectorAll('.key-term').forEach(term => {
      const toggleTerm = () => {
        if (!term.closest('.cloze-on')) return;
        term.classList.toggle('revealed');
      };
      term.addEventListener('click', toggleTerm);
      term.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          toggleTerm();
        }
      });
    });

    // 绑定自测题选项点击
    wrap.querySelectorAll('.quiz-opt').forEach(optBtn => {
      optBtn.addEventListener('click', () => {
        const qi = Number(optBtn.dataset.q);
        const oi = Number(optBtn.dataset.opt);
        const q = t.quizzes[qi];
        const card = wrap.querySelector(`.quiz-card[data-quiz-idx="${qi}"]`);
        if (!card || !q) return;

        card.querySelectorAll('.quiz-opt').forEach(b => {
          b.classList.remove('is-correct', 'is-wrong');
          const bIdx = Number(b.dataset.opt);
          if (bIdx === q.ans) b.classList.add('is-correct');
          else if (bIdx === oi && oi !== q.ans) b.classList.add('is-wrong');
        });
        const exp = card.querySelector(`[data-exp="${qi}"]`);
        if (exp) exp.classList.add('visible');
      });
    });

    const resetBtn = document.getElementById('btn-reset-quiz');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        wrap.querySelectorAll('.quiz-opt').forEach(b => b.classList.remove('is-correct', 'is-wrong'));
        wrap.querySelectorAll('.quiz-explain').forEach(e => e.classList.remove('visible'));
        showToast('已重置本节自测题');
      });
    }
  }

  function syncMobileBottomBar() {
    const bar = document.getElementById('mobile-bottom-bar');
    if (!bar) return;
    if (state.route !== 'topic' || !state.topicId || !BOOK.topicMap[state.topicId]) {
      bar.classList.remove('active');
      bar.style.display = 'none';
      return;
    }
    bar.style.display = '';
    bar.classList.add('active');

    const idx = BOOK.topicOrder.indexOf(state.topicId);
    const prevBtn = document.getElementById('mbar-prev');
    const nextBtn = document.getElementById('mbar-next');
    const clozeBtn = document.getElementById('mbar-cloze');
    const doneBtn = document.getElementById('mbar-done');

    if (prevBtn) prevBtn.disabled = idx <= 0;
    if (nextBtn) nextBtn.disabled = idx < 0 || idx >= BOOK.topicOrder.length - 1;
    if (clozeBtn) {
      clozeBtn.textContent = state.globalCloze ? '显示' : '挖空';
      clozeBtn.classList.toggle('active-ink', state.globalCloze);
    }
    if (doneBtn) {
      const done = state.doneSet.has(state.topicId);
      doneBtn.textContent = done ? '✓ 已完' : '○ 完成';
      doneBtn.classList.toggle('active-ink', done);
    }
  }

  function updateGlobalClozeBtn() {
    const btn = document.getElementById('btn-global-cloze');
    const lbl = document.getElementById('global-cloze-label');
    if (btn && lbl) {
      if (state.route !== 'topic') {
        btn.style.display = 'none';
      } else {
        btn.style.display = 'inline-flex';
        btn.classList.toggle('active-ink', state.globalCloze);
        lbl.textContent = state.globalCloze ? '显示全部重点' : '一键挖空练习';
      }
    }
    syncMobileBottomBar();
  }

  function toggleGlobalCloze() {
    const wrap = document.getElementById('content-wrap');
    if (!wrap) return;
    state.globalCloze = !state.globalCloze;
    wrap.querySelectorAll('[data-cloze-card]').forEach(card => {
      card.classList.toggle('cloze-on', state.globalCloze);
      card.querySelectorAll('.key-term').forEach(el => el.classList.remove('revealed'));
      const btn = card.querySelector('[data-card-cloze]');
      if (btn) {
        btn.textContent = state.globalCloze ? '显示本卡重点' : '遮挡本卡重点';
        btn.classList.toggle('active-ink', state.globalCloze);
      }
    });
    updateGlobalClozeBtn();
  }

  function handleRoute() {
    const raw = (window.location.hash || '#/home').replace(/^#\/?/, '');
    const parts = raw.split('/');
    const route = parts[0] || 'home';
    const arg = parts[1] || null;

    const wrap = document.getElementById('content-wrap');
    const crumb = document.getElementById('topbar-crumb');

    if (route === 'topic' && arg && BOOK.topicMap[arg]) {
      state.route = 'topic';
      state.topicId = arg;
      const t = BOOK.topicMap[arg];
      state.openChapters.add(t.chapterId);
      state.openSections.add(t.sectionId);
      if (crumb) crumb.textContent = `${t.chapterTitle} · ${t.num ? t.num + ' ' : ''}${t.title}`;
      renderTopic(wrap, arg);
    } else {
      state.route = 'home';
      state.topicId = null;
      if (crumb) crumb.textContent = 'C++ 教材同步极简手册';
      renderHome(wrap, true);
      updateGlobalClozeBtn();
    }

    renderSidebar();
    renderReviewedDrawer();
    syncMobileBottomBar();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function setupTouchGestures() {
    let startX = 0, startY = 0, tracking = false;
    document.addEventListener('touchstart', (ev) => {
      if (!isDrawerViewport() || ev.touches.length !== 1) return;
      const t = ev.touches[0];
      startX = t.clientX;
      startY = t.clientY;
      // 仅在“从屏幕最左侧边缘右滑打开”或“侧栏已打开时左滑关闭”才接管手势，绝不干扰代码块横向滚动！
      tracking = (state.sidebarHidden && startX <= 34) || (!state.sidebarHidden);
    }, { passive: true });

    document.addEventListener('touchend', (ev) => {
      if (!tracking || !ev.changedTouches.length) return;
      tracking = false;
      const t = ev.changedTouches[0];
      const dx = t.clientX - startX;
      const dy = Math.abs(t.clientY - startY);
      if (dy > 55) return; // 垂直滚动，忽略
      if (state.sidebarHidden && dx > 55) {
        state.sidebarHidden = false;
        applySidebarVisibility();
      } else if (!state.sidebarHidden && dx < -55) {
        state.sidebarHidden = true;
        applySidebarVisibility();
      }
    }, { passive: true });
  }

  function registerPwa() {
    // 仅在 http/https 下注册离线 Service Worker（双击本地 file:// 打开时自动跳过不报错）
    if ('serviceWorker' in navigator && (location.protocol === 'http:' || location.protocol === 'https:')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
    window.addEventListener('beforeinstallprompt', (ev) => {
      ev.preventDefault();
      state.installPromptEvent = ev;
      if (state.route === 'home') {
        const wrap = document.getElementById('content-wrap');
        if (wrap) renderHome(wrap, false);
      }
    });
  }

  function init() {
    loadState();
    applySidebarVisibility();
    setupTouchGestures();
    registerPwa();

    document.getElementById('btn-toggle-sidebar')?.addEventListener('click', () => {
      state.sidebarHidden = !state.sidebarHidden;
      if (!isDrawerViewport()) {
        try { localStorage.setItem(STORAGE_SIDEBAR, state.sidebarHidden ? '1' : '0'); } catch (e) {}
      }
      applySidebarVisibility();
    });

    document.getElementById('sidebar-progress')?.addEventListener('click', () => {
      state.reviewedDrawerOpen = !state.reviewedDrawerOpen;
      renderReviewedDrawer();
    });

    document.getElementById('sidebar-scrim')?.addEventListener('click', () => {
      state.sidebarHidden = true;
      applySidebarVisibility();
    });

    document.getElementById('btn-global-cloze')?.addEventListener('click', toggleGlobalCloze);

    // 绑定手机单手快捷底栏按钮
    document.getElementById('mbar-menu')?.addEventListener('click', () => {
      state.sidebarHidden = !state.sidebarHidden;
      applySidebarVisibility();
    });
    document.getElementById('mbar-prev')?.addEventListener('click', () => {
      const idx = BOOK.topicOrder.indexOf(state.topicId);
      if (idx > 0) window.location.hash = `#/topic/${BOOK.topicOrder[idx - 1]}`;
    });
    document.getElementById('mbar-next')?.addEventListener('click', () => {
      const idx = BOOK.topicOrder.indexOf(state.topicId);
      if (idx >= 0 && idx < BOOK.topicOrder.length - 1) window.location.hash = `#/topic/${BOOK.topicOrder[idx + 1]}`;
    });
    document.getElementById('mbar-cloze')?.addEventListener('click', toggleGlobalCloze);
    document.getElementById('mbar-done')?.addEventListener('click', () => {
      if (state.topicId) toggleDone(state.topicId);
    });

    window.addEventListener('hashchange', handleRoute);
    handleRoute();
  }

  init();
})();
