/**
 * MEASUREMENT HUB (SEE10123 — Alat Pengukuran)
 * Main Application Logic & State Engine
 */

(function () {
  'use strict';

  // =========================================================================
  // 1. STATE STORE & LOCAL STORAGE
  // =========================================================================
  const STORAGE_KEY = 'MH_USER_STATE_V1';

  const defaultState = {
    user: {
      name: '',
      role: 'student', // 'student' | 'lecturer'
      loggedIn: false,
      firstTime: true
    },
    xp: 0,
    level: 1,
    streak: 3,
    lastActiveDate: new Date().toISOString().split('T')[0],
    badges: [],
    completedModules: [],
    masteredModules: [],
    identifiedTools: [],
    hotspotsLearned: [],
    answeredScenarios: {},
    quizScores: {},
    simCompleted: {},
    sopCompleted: {},
    weakTopics: ['Osiloskop (Time/Div)', 'Sambungan Meter Selari vs Siri'],
    history: []
  };

  let state = loadState();

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return Object.assign({}, defaultState, JSON.parse(saved));
      }
    } catch (e) {
      console.warn('Could not load saved state, using default', e);
    }
    return JSON.parse(JSON.stringify(defaultState));
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Failed to save state', e);
    }
  }

  // Active Simulator Instance Tracking
  let activeSimInstance = null;

  // =========================================================================
  // 2. GAMIFICATION & NOTIFICATIONS
  // =========================================================================
  function addXP(amount, reason) {
    if (amount <= 0) return;
    state.xp += amount;
    
    // Check level progression
    const levels = (window.MH_DATA && window.MH_DATA.levels) || [
      { level: 1, name: 'Measurement Beginner', minXP: 0, icon: '🌱' },
      { level: 2, name: 'Tool Explorer', minXP: 200, icon: '🔧' },
      { level: 3, name: 'Measurement Trainee', minXP: 500, icon: '📐' },
      { level: 4, name: 'Lab Ready', minXP: 1000, icon: '🔬' },
      { level: 5, name: 'Measurement Technician', minXP: 2000, icon: '⚙️' },
      { level: 6, name: 'Measurement Master', minXP: 3500, icon: '🏆' }
    ];

    let currentLevelObj = levels[0];
    for (let l of levels) {
      if (state.xp >= l.minXP) {
        currentLevelObj = l;
      }
    }

    if (currentLevelObj.level > state.level) {
      state.level = currentLevelObj.level;
      showToast(
        `🎉 TAHNIAH! TAHAP NAIK: TAHAP ${state.level}`,
        `Anda kini bergelar ${currentLevelObj.name} ${currentLevelObj.icon}!`,
        'success'
      );
    }

    showToast(`+${amount} XP`, reason || 'Aktiviti selesai', 'xp', amount);
    checkBadges();
    saveState();
    updateUserHeader();
  }

  function checkBadges() {
    if (!window.MH_DATA || !window.MH_DATA.badges) return;
    const badges = window.MH_DATA.badges;

    badges.forEach(badge => {
      if (state.badges.includes(badge.id)) return;

      let unlock = false;
      if (badge.id === 'tool-spotter' && state.identifiedTools.length >= 5) unlock = true;
      if (badge.id === 'multimeter-explorer' && state.completedModules.includes('multimeter')) unlock = true;
      if (badge.id === 'waveform-explorer' && state.completedModules.includes('osiloskop')) unlock = true;
      if (badge.id === 'simulation-ready' && Object.keys(state.simCompleted).length >= 1) unlock = true;
      if (badge.id === 'safety-first' && Object.keys(state.sopCompleted).length >= 2) unlock = true;
      if (badge.id === 'measurement-master' && state.completedModules.length >= 7) unlock = true;
      if (badge.id === 'streak-champion' && state.streak >= 7) unlock = true;

      if (unlock) {
        state.badges.push(badge.id);
        showToast(
          `🏆 LENCANA DIBUKA: ${badge.name}`,
          `${badge.icon} ${badge.description}`,
          'badge'
        );
        addXP(badge.xp || 50, `Lencana ${badge.name}`);
      }
    });
  }

  function showToast(title, message, type = 'info', extraXP = 0) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.style.cssText = `
      background: rgba(15, 23, 42, 0.95);
      border: 1px solid ${type === 'xp' ? 'var(--mh-accent)' : type === 'badge' ? 'var(--mh-warning)' : 'var(--mh-primary)'};
      border-left: 5px solid ${type === 'xp' ? 'var(--mh-accent)' : type === 'badge' ? '#fbbf24' : 'var(--mh-primary)'};
      padding: 12px 18px;
      border-radius: 10px;
      margin-bottom: 10px;
      color: #fff;
      box-shadow: 0 10px 25px rgba(0,0,0,0.5);
      backdrop-filter: blur(8px);
      animation: slideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 280px;
      max-width: 380px;
      pointer-events: auto;
      z-index: 9999;
    `;

    let iconHtml = '<i class="fa-solid fa-bell" style="color: var(--mh-primary);"></i>';
    if (type === 'xp') iconHtml = '<i class="fa-solid fa-bolt" style="color: var(--mh-accent); font-size: 1.5rem;"></i>';
    if (type === 'badge') iconHtml = '<i class="fa-solid fa-award" style="color: #fbbf24; font-size: 1.5rem;"></i>';
    if (type === 'success') iconHtml = '<i class="fa-solid fa-circle-check" style="color: var(--mh-success); font-size: 1.3rem;"></i>';

    toast.innerHTML = `
      <div>${iconHtml}</div>
      <div style="flex:1;">
        <div style="font-weight: 700; font-size: 0.9rem; color: #fff;">${title}</div>
        <div style="font-size: 0.8rem; color: var(--mh-text-secondary);">${message}</div>
      </div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(50px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  // =========================================================================
  // 3. UI RENDERING & COMPONENT BUILDERS
  // =========================================================================
  function updateUserHeader() {
    const nameEl = document.getElementById('sidebar-user-name');
    const xpEl = document.getElementById('sidebar-xp');
    if (nameEl) nameEl.textContent = state.user.name || (state.user.role === 'lecturer' ? 'Pensyarah' : 'Pelajar');
    if (xpEl) xpEl.textContent = `${state.xp} XP`;

    const navLecturer = document.getElementById('nav-lecturer');
    if (navLecturer) {
      navLecturer.style.display = state.user.role === 'lecturer' ? 'flex' : 'none';
    }
  }

  function switchPage(pageId) {
    // Hide all pages
    document.querySelectorAll('#main-content .page').forEach(p => {
      p.classList.remove('active');
      p.style.display = 'none';
    });

    // Destroy active simulator if navigating away from simulation page
    if (pageId !== 'page-simulasi' && activeSimInstance) {
      try {
        if (typeof activeSimInstance.destroy === 'function') activeSimInstance.destroy();
      } catch (e) { }
      activeSimInstance = null;
    }

    // Show target page
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
      targetPage.classList.add('active');
      targetPage.style.display = 'block';
    }

    // Update active nav items
    document.querySelectorAll('.nav-item').forEach(nav => {
      if (nav.getAttribute('data-page') === pageId) {
        nav.classList.add('active');
      } else {
        nav.classList.remove('active');
      }
    });

    // Render page content
    if (pageId === 'page-dashboard') renderDashboard();
    if (pageId === 'page-belajar') renderLearningPath();
    if (pageId === 'page-kenali-alat') renderToolsGrid();
    if (pageId === 'page-pilih-alat') renderScenarios();
    if (pageId === 'page-sop-lab') renderSOPLab();
    if (pageId === 'page-simulasi') renderSimulatorsPage();
    if (pageId === 'page-kuiz') renderQuizPage();
    if (pageId === 'page-cabaran') renderFinalChallenge();
    if (pageId === 'page-kemajuan') renderProgressPage();
    if (pageId === 'page-pensyarah') renderLecturerDashboard();
    if (pageId === 'page-ai-tutor') renderAITutor();

    // Scroll to top
    const mainContent = document.getElementById('main-content');
    if (mainContent) mainContent.scrollTop = 0;
  }

  // -------------------------------------------------------------------------
  // 3.1 DASHBOARD VIEW
  // -------------------------------------------------------------------------
  function renderDashboard() {
    const container = document.getElementById('page-dashboard');
    if (!container) return;

    const data = window.MH_DATA || {};
    const totalOfficialModules = 7;
    const completedCount = state.completedModules.length;
    const progressPercent = Math.min(100, Math.round((completedCount / totalOfficialModules) * 100));

    const levels = data.levels || [];
    const currentLevelObj = levels.find(l => l.level === state.level) || { name: 'Measurement Beginner', icon: '🌱' };

    container.innerHTML = `
      <div style="margin-bottom: 2rem;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem;">
          <div>
            <span class="mh-badge" style="background: rgba(37, 99, 235, 0.2); color: var(--mh-primary-light); margin-bottom: 0.5rem; display: inline-block;">
              <i class="fa-solid fa-bolt"></i> SEE10123 — Alat Pengukuran
            </span>
            <h1 style="font-size: 2.2rem; margin-bottom: 0.25rem;">Selamat Datang, ${state.user.name || 'Pelajar'}! 👋</h1>
            <p style="color: var(--mh-text-secondary); font-size: 1rem;">
              "Kenali. Pilih. Ukur. Kuasai." — Platform pembelajaran makmal pengukuran elektrik interaktif Kolej Komuniti.
            </p>
          </div>
          <button id="btn-quick-continue" class="mh-btn mh-btn-primary mh-btn-lg" style="box-shadow: 0 4px 20px rgba(37,99,235,0.4);">
            <i class="fa-solid fa-play"></i> Teruskan Pembelajaran
          </button>
        </div>
      </div>

      <!-- Quick Stats Grid -->
      <div class="dashboard-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1.25rem; margin-bottom: 2rem;">
        <div class="mh-card stat-card" style="padding: 1.25rem; border-left: 4px solid var(--mh-primary);">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div>
              <div style="font-size: 0.85rem; color: var(--mh-text-secondary); text-transform: uppercase; font-weight: 600;">Kemajuan Keseluruhan</div>
              <div style="font-size: 2rem; font-weight: 700; color: #fff; margin: 0.25rem 0;">${progressPercent}%</div>
            </div>
            <div style="width: 48px; height: 48px; border-radius: 12px; background: rgba(37,99,235,0.15); display: flex; align-items: center; justify-content: center; font-size: 1.5rem; color: var(--mh-primary-light);">
              <i class="fa-solid fa-chart-line"></i>
            </div>
          </div>
          <div class="mh-progress" style="height: 6px; margin-top: 0.75rem; background: rgba(255,255,255,0.1); border-radius: 3px; overflow: hidden;">
            <div style="width: ${progressPercent}%; height: 100%; background: var(--mh-gradient-primary); transition: width 0.5s ease;"></div>
          </div>
        </div>

        <div class="mh-card stat-card" style="padding: 1.25rem; border-left: 4px solid var(--mh-accent);">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div>
              <div style="font-size: 0.85rem; color: var(--mh-text-secondary); text-transform: uppercase; font-weight: 600;">Mata Pengalaman (XP)</div>
              <div style="font-size: 2rem; font-weight: 700; color: var(--mh-accent); margin: 0.25rem 0;">${state.xp} XP</div>
            </div>
            <div style="width: 48px; height: 48px; border-radius: 12px; background: rgba(245,158,11,0.15); display: flex; align-items: center; justify-content: center; font-size: 1.5rem; color: var(--mh-accent);">
              <i class="fa-solid fa-bolt"></i>
            </div>
          </div>
          <div style="font-size: 0.8rem; color: var(--mh-text-muted);">Tahap ${state.level}: ${currentLevelObj.name} ${currentLevelObj.icon}</div>
        </div>

        <div class="mh-card stat-card" style="padding: 1.25rem; border-left: 4px solid var(--mh-success);">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div>
              <div style="font-size: 0.85rem; color: var(--mh-text-secondary); text-transform: uppercase; font-weight: 600;">Lencana Pencapaian</div>
              <div style="font-size: 2rem; font-weight: 700; color: #fff; margin: 0.25rem 0;">${state.badges.length} / ${(data.badges || []).length}</div>
            </div>
            <div style="width: 48px; height: 48px; border-radius: 12px; background: rgba(16,185,129,0.15); display: flex; align-items: center; justify-content: center; font-size: 1.5rem; color: var(--mh-success);">
              <i class="fa-solid fa-award"></i>
            </div>
          </div>
          <div style="font-size: 0.8rem; color: var(--mh-text-muted);">${(data.badges || []).length - state.badges.length} lencana lagi menanti anda</div>
        </div>

        <div class="mh-card stat-card" style="padding: 1.25rem; border-left: 4px solid #f97316;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div>
              <div style="font-size: 0.85rem; color: var(--mh-text-secondary); text-transform: uppercase; font-weight: 600;">Streak Belajar</div>
              <div style="font-size: 2rem; font-weight: 700; color: #f97316; margin: 0.25rem 0;">🔥 ${state.streak} Hari</div>
            </div>
            <div style="width: 48px; height: 48px; border-radius: 12px; background: rgba(249,115,22,0.15); display: flex; align-items: center; justify-content: center; font-size: 1.5rem; color: #f97316;">
              <i class="fa-solid fa-fire"></i>
            </div>
          </div>
          <div style="font-size: 0.8rem; color: var(--mh-text-muted);">Hebat! Kekalkan momentum belajar anda!</div>
        </div>
      </div>

      <!-- Current Mission Banner -->
      <div class="mh-card" style="background: linear-gradient(135deg, rgba(37,99,235,0.2) 0%, rgba(124,58,237,0.2) 100%); border: 1px solid rgba(37,99,235,0.4); padding: 1.5rem; margin-bottom: 2rem; border-radius: 16px;">
        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem;">
          <div style="display: flex; align-items: center; gap: 1.25rem;">
            <div style="width: 56px; height: 56px; border-radius: 14px; background: var(--mh-primary); display: flex; align-items: center; justify-content: center; font-size: 1.8rem; color: #fff; box-shadow: 0 0 15px rgba(37,99,235,0.6);">
              <i class="fa-solid fa-bullseye"></i>
            </div>
            <div>
              <span class="mh-badge" style="background: var(--mh-accent); color: #000; font-weight: 700; font-size: 0.75rem;">MISI AKTIF</span>
              <h3 style="margin: 0.25rem 0 0.15rem 0; font-size: 1.2rem;">MISI 01 — Kenali 5 Alat Pengukuran</h3>
              <p style="color: var(--mh-text-secondary); font-size: 0.875rem; margin: 0;">
                Terokai sekurang-kurangnya 5 alat pengukuran dan bahagian interaktif untuk membuka lencana <strong>TOOL SPOTTER</strong> (+50 XP).
              </p>
            </div>
          </div>
          <button id="btn-mission-cta" class="mh-btn mh-btn-primary">
            Teruskan Misi <i class="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      </div>

      <!-- Main Navigation Quick Links -->
      <h3 style="font-size: 1.25rem; margin-bottom: 1rem;"><i class="fa-solid fa-compass" style="color: var(--mh-primary);"></i> Modul Pembelajaran Utama</h3>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.25rem; margin-bottom: 2.5rem;">
        
        <div class="mh-card module-quick-card" data-target="page-belajar" style="cursor: pointer; padding: 1.5rem; transition: transform 0.2s ease, border-color 0.2s ease;">
          <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem;">
            <div style="font-size: 2rem; background: rgba(37,99,235,0.15); width: 50px; height: 50px; border-radius: 12px; display: flex; align-items: center; justify-content: center;">
              🎓
            </div>
            <div>
              <h4 style="margin: 0; font-size: 1.1rem;">Laluan Belajar Silibus</h4>
              <span style="font-size: 0.8rem; color: var(--mh-text-secondary);">Unit 1.0 hingga Unit 4.0</span>
            </div>
          </div>
          <p style="color: var(--mh-text-secondary); font-size: 0.875rem;">Ikuti susunan pembelajaran tersusun lengkap dengan objektif CLO 1 & CLO 2.</p>
        </div>

        <div class="mh-card module-quick-card" data-target="page-kenali-alat" style="cursor: pointer; padding: 1.5rem; transition: transform 0.2s ease, border-color 0.2s ease;">
          <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem;">
            <div style="font-size: 2rem; background: rgba(16,185,129,0.15); width: 50px; height: 50px; border-radius: 12px; display: flex; align-items: center; justify-content: center;">
              🔍
            </div>
            <div>
              <h4 style="margin: 0; font-size: 1.1rem;">Kenali Alat & Hotspot</h4>
              <span style="font-size: 0.8rem; color: var(--mh-text-secondary);">14 Alat Pengukuran</span>
            </div>
          </div>
          <p style="color: var(--mh-text-secondary); font-size: 0.875rem;">Ketahui fungsi tombol, skala, terminal prob dan langkah keselamatan.</p>
        </div>

        <div class="mh-card module-quick-card" data-target="page-simulasi" style="cursor: pointer; padding: 1.5rem; transition: transform 0.2s ease, border-color 0.2s ease;">
          <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem;">
            <div style="font-size: 2rem; background: rgba(245,158,11,0.15); width: 50px; height: 50px; border-radius: 12px; display: flex; align-items: center; justify-content: center;">
              🕹️
            </div>
            <div>
              <h4 style="margin: 0; font-size: 1.1rem;">Makmal Maya (Simulator)</h4>
              <span style="font-size: 0.8rem; color: var(--mh-text-secondary);">7 Simulator Interaktif</span>
            </div>
          </div>
          <p style="color: var(--mh-text-secondary); font-size: 0.875rem;">Berlatih menggunakan Multimeter, Osiloskop, Penjana Isyarat, dan Tetimbang Wheatstone.</p>
        </div>

        <div class="mh-card module-quick-card" data-target="page-pilih-alat" style="cursor: pointer; padding: 1.5rem; transition: transform 0.2s ease, border-color 0.2s ease;">
          <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem;">
            <div style="font-size: 2rem; background: rgba(239,68,68,0.15); width: 50px; height: 50px; border-radius: 12px; display: flex; align-items: center; justify-content: center;">
              🎯
            </div>
            <div>
              <h4 style="margin: 0; font-size: 1.1rem;">Misi: Pilih Alat Tepat</h4>
              <span style="font-size: 0.8rem; color: var(--mh-text-secondary);">32+ Senario Makmal</span>
            </div>
          </div>
          <p style="color: var(--mh-text-secondary); font-size: 0.875rem;">Uji keupayaan memilih alat dan konfigurasi berdasarkan situasi sebenar makmal.</p>
        </div>

      </div>

      <!-- Footer Course Disclaimer -->
      <div style="text-align: center; padding: 2rem 0; border-top: 1px solid var(--mh-glass-border); color: var(--mh-text-muted); font-size: 0.85rem;">
        <p style="margin-bottom: 0.25rem;"><strong>SEE10123 — Alat Pengukuran</strong> • Learning Hub untuk tujuan pembelajaran Kolej Komuniti.</p>
        <p style="font-style: italic;">"Rujuk manual dan SOP alat sebenar semasa menjalankan kerja amali di makmal fizikal."</p>
      </div>
    `;

    // Event handlers for dashboard
    const btnContinue = container.querySelector('#btn-quick-continue');
    if (btnContinue) btnContinue.addEventListener('click', () => switchPage('page-belajar'));

    const btnMission = container.querySelector('#btn-mission-cta');
    if (btnMission) btnMission.addEventListener('click', () => switchPage('page-kenali-alat'));

    container.querySelectorAll('.module-quick-card').forEach(card => {
      card.addEventListener('click', () => {
        const target = card.getAttribute('data-target');
        if (target) switchPage(target);
      });
    });
  }

  // -------------------------------------------------------------------------
  // 3.2 LEARNING PATH VIEW
  // -------------------------------------------------------------------------
  function renderLearningPath() {
    const container = document.getElementById('page-belajar');
    if (!container) return;

    const data = window.MH_DATA || {};
    const modules = data.modules || [];

    let nodesHtml = '';
    modules.forEach((mod, idx) => {
      const isCompleted = state.completedModules.includes(mod.id);
      const isEnrichment = mod.enrichment === true;
      const statusLabel = isCompleted ? 'SELESAI' : (idx === 0 || state.completedModules.includes(modules[idx - 1]?.id)) ? 'BOLEH MULA' : 'TERKUNCI';
      const statusColor = isCompleted ? 'var(--mh-success)' : statusLabel === 'BOLEH MULA' ? 'var(--mh-primary-light)' : 'var(--mh-text-muted)';

      nodesHtml += `
        <div class="learning-path-node mh-card" style="margin-bottom: 1.5rem; padding: 1.5rem; position: relative; border-left: 6px solid ${statusColor};" data-mod-id="${mod.id}">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem;">
            <div style="display: flex; gap: 1.25rem; align-items: flex-start;">
              <div style="font-size: 2.2rem; background: rgba(255,255,255,0.05); width: 56px; height: 56px; border-radius: 14px; display: flex; align-items: center; justify-content: center;">
                ${mod.icon || '📘'}
              </div>
              <div>
                <div style="display: flex; gap: 0.5rem; align-items: center; margin-bottom: 0.25rem;">
                  <span class="mh-badge" style="background: ${isEnrichment ? '#f59e0b' : 'rgba(37,99,235,0.2)'}; color: ${isEnrichment ? '#000' : 'var(--mh-primary-light)'}; font-weight: 700;">
                    ${isEnrichment ? 'MODUL PENGAYAAN' : `UNIT ${mod.unit}`}
                  </span>
                  <span style="font-size: 0.75rem; color: ${statusColor}; font-weight: 700; text-transform: uppercase;">
                    <i class="fa-solid fa-${isCompleted ? 'check-circle' : 'circle-dot'}"></i> ${statusLabel}
                  </span>
                </div>
                <h3 style="margin: 0; font-size: 1.25rem;">${mod.title}</h3>
                <p style="color: var(--mh-text-secondary); font-size: 0.875rem; margin: 0.35rem 0 0.75rem 0;">${mod.description}</p>
                
                ${isEnrichment ? `
                  <div style="background: rgba(245, 158, 11, 0.1); border: 1px solid rgba(245, 158, 11, 0.3); padding: 6px 12px; border-radius: 8px; font-size: 0.78rem; color: #fbbf24; margin-bottom: 0.75rem;">
                    <i class="fa-solid fa-circle-info"></i> <strong>Nota Pengayaan:</strong> Topik pengayaan tambahan untuk pemahaman lanjutan (bukan topik silibus khusus dalam dokumen SEE10123).
                  </div>
                ` : ''}

                <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                  ${(mod.cloMapping || []).map(clo => `<span style="font-size: 0.7rem; background: rgba(255,255,255,0.08); padding: 2px 8px; border-radius: 4px; color: var(--mh-text-muted);">${clo}</span>`).join('')}
                </div>
              </div>
            </div>

            <div style="display: flex; gap: 0.5rem; align-items: center;">
              <button class="mh-btn mh-btn-primary btn-open-lesson" data-mod-id="${mod.id}">
                <i class="fa-solid fa-book-open"></i> Baca Nota
              </button>
              <button class="mh-btn mh-btn-outline btn-quick-quiz" data-mod-id="${mod.id}">
                <i class="fa-solid fa-vial"></i> Kuiz Modul
              </button>
            </div>
          </div>
        </div>
      `;
    });

    container.innerHTML = `
      <div style="margin-bottom: 2rem;">
        <span class="mh-badge" style="background: rgba(37, 99, 235, 0.2); color: var(--mh-primary-light);">STRUKTUR KURSUS</span>
        <h2 style="font-size: 1.8rem; margin: 0.25rem 0 0.5rem 0;">Laluan Pembelajaran SEE10123</h2>
        <p style="color: var(--mh-text-secondary); max-width: 800px;">
          Laluan berstruktur bermula dari konsep asas Meter Arus Terus (AT) sehingga ke Meter Tenaga dan Pengayaan LCR Meter.
        </p>
      </div>

      <div class="learning-path-wrapper" style="max-width: 900px;">
        ${nodesHtml}

        <!-- Final Challenge Card -->
        <div class="mh-card" style="background: linear-gradient(135deg, rgba(245,158,11,0.15) 0%, rgba(239,68,68,0.15) 100%); border: 2px solid var(--mh-accent); padding: 1.75rem; border-radius: 16px; margin-top: 2rem;">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
            <div style="display: flex; gap: 1.25rem; align-items: center;">
              <div style="font-size: 2.5rem; background: var(--mh-accent); color: #000; width: 64px; height: 64px; border-radius: 16px; display: flex; align-items: center; justify-content: center; font-weight: bold;">
                🏆
              </div>
              <div>
                <span class="mh-badge" style="background: #000; color: var(--mh-accent); font-weight: 700;">PENILAIAN AKHIR</span>
                <h3 style="margin: 0.25rem 0; font-size: 1.3rem;">MEASUREMENT MASTER FINAL CHALLENGE</h3>
                <p style="color: var(--mh-text-secondary); font-size: 0.875rem; margin: 0;">10 Cabaran Praktikal Berperingkat untuk membuktikan kepakaran anda.</p>
              </div>
            </div>
            <button id="btn-goto-challenge" class="mh-btn mh-btn-warning mh-btn-lg" style="color: #000; font-weight: 700;">
              Mulakan Cabaran Akhir <i class="fa-solid fa-trophy"></i>
            </button>
          </div>
        </div>
      </div>
    `;

    // Event handlers
    container.querySelectorAll('.btn-open-lesson').forEach(btn => {
      btn.addEventListener('click', () => {
        const modId = btn.getAttribute('data-mod-id');
        openLessonModal(modId);
      });
    });

    container.querySelectorAll('.btn-quick-quiz').forEach(btn => {
      btn.addEventListener('click', () => {
        switchPage('page-kuiz');
      });
    });

    const btnChallenge = container.querySelector('#btn-goto-challenge');
    if (btnChallenge) {
      btnChallenge.addEventListener('click', () => switchPage('page-cabaran'));
    }
  }

  function openLessonModal(moduleId) {
    const data = window.MH_DATA || {};
    const mod = (data.modules || []).find(m => m.id === moduleId);
    if (!mod) return;

    const modal = document.getElementById('modal-container');
    const contentArea = document.getElementById('modal-content-area');
    if (!modal || !contentArea) return;

    const lesson = (mod.lessons && mod.lessons[0]) || { title: mod.title, content: mod.description, objectives: [], keyPoints: [] };

    contentArea.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; border-bottom: 1px solid var(--mh-glass-border); padding-bottom: 0.75rem;">
        <div style="display: flex; align-items: center; gap: 0.75rem;">
          <span style="font-size: 1.75rem;">${mod.icon || '📘'}</span>
          <div>
            <span class="mh-badge" style="background: rgba(37,99,235,0.2); color: var(--mh-primary-light); font-size: 0.75rem;">${mod.enrichment ? 'MODUL PENGAYAAN' : `UNIT ${mod.unit}`}</span>
            <h3 style="margin: 0; font-size: 1.25rem;">${lesson.title || mod.title}</h3>
          </div>
        </div>
        <button id="btn-close-modal" style="background: none; border: none; color: var(--mh-text-muted); font-size: 1.5rem; cursor: pointer;">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <div style="max-height: 65vh; overflow-y: auto; padding-right: 0.5rem;">
        <!-- Objectives -->
        <div style="background: rgba(37,99,235,0.08); border-left: 4px solid var(--mh-primary); padding: 12px 16px; border-radius: 8px; margin-bottom: 1.25rem;">
          <h4 style="margin: 0 0 0.25rem 0; font-size: 0.9rem; color: var(--mh-primary-light);"><i class="fa-solid fa-bullseye"></i> Objektif Pembelajaran:</h4>
          <ul style="margin: 0; padding-left: 1.25rem; font-size: 0.85rem; color: var(--mh-text-secondary);">
            ${(lesson.objectives || []).map(obj => `<li>${obj}</li>`).join('')}
          </ul>
        </div>

        <!-- Lesson HTML Content -->
        <div style="color: var(--mh-text-primary); line-height: 1.7; font-size: 0.95rem; margin-bottom: 1.5rem;">
          ${lesson.content || `<p>${mod.description}</p>`}
        </div>

        <!-- Key Points -->
        ${(lesson.keyPoints && lesson.keyPoints.length > 0) ? `
          <div style="background: rgba(16,185,129,0.08); border-left: 4px solid var(--mh-success); padding: 12px 16px; border-radius: 8px; margin-bottom: 1rem;">
            <h4 style="margin: 0 0 0.25rem 0; font-size: 0.9rem; color: var(--mh-success);"><i class="fa-solid fa-key"></i> Perkara Utama (Key Points):</h4>
            <ul style="margin: 0; padding-left: 1.25rem; font-size: 0.85rem; color: var(--mh-text-secondary);">
              ${lesson.keyPoints.map(kp => `<li>${kp}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
      </div>

      <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid var(--mh-glass-border);">
        <span style="font-size: 0.8rem; color: var(--mh-text-muted);">Selesai membaca? Tekan untuk tebus markah XP!</span>
        <button id="btn-complete-lesson" class="mh-btn mh-btn-success">
          <i class="fa-solid fa-check"></i> Selesai Baca (+15 XP)
        </button>
      </div>
    `;

    modal.style.display = 'flex';

    contentArea.querySelector('#btn-close-modal').addEventListener('click', () => {
      modal.style.display = 'none';
    });

    contentArea.querySelector('#btn-complete-lesson').addEventListener('click', () => {
      if (!state.completedModules.includes(moduleId)) {
        state.completedModules.push(moduleId);
        addXP(15, `Selesai membaca modul: ${mod.title}`);
      } else {
        showToast('Info', 'Anda telah menyelesaikan modul ini sebelum ini.', 'info');
      }
      modal.style.display = 'none';
      renderLearningPath();
    });
  }

  // -------------------------------------------------------------------------
  // 3.3 KENALI ALAT (TOOL GRID) VIEW
  // -------------------------------------------------------------------------
  function renderToolsGrid() {
    const container = document.getElementById('page-kenali-alat');
    if (!container) return;

    const data = window.MH_DATA || {};
    const tools = data.tools || [];

    let cardsHtml = '';
    tools.forEach(tool => {
      const isIdentified = state.identifiedTools.includes(tool.id);
      const isEnrichment = tool.enrichment === true;

      cardsHtml += `
        <div class="mh-card tool-card" style="padding: 1.5rem; display: flex; flex-direction: column; justify-content: space-between; transition: transform 0.2s ease, box-shadow 0.2s ease;" data-tool-id="${tool.id}">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
              <div style="font-size: 2.5rem; width: 60px; height: 60px; border-radius: 14px; background: rgba(255,255,255,0.05); display: flex; align-items: center; justify-content: center; border: 1px solid rgba(255,255,255,0.1);">
                ${tool.icon || '🔧'}
              </div>
              <span class="mh-badge" style="background: ${isEnrichment ? '#f59e0b' : 'rgba(37,99,235,0.2)'}; color: ${isEnrichment ? '#000' : 'var(--mh-primary-light)'}; font-size: 0.7rem; font-weight: 700;">
                ${isEnrichment ? 'PENGAYAAN' : tool.category || 'SEE10123'}
              </span>
            </div>

            <h3 style="font-size: 1.2rem; margin: 0.25rem 0 0.1rem 0;">${tool.name}</h3>
            <div style="font-size: 0.8rem; color: var(--mh-text-muted); margin-bottom: 0.75rem;">${tool.nameEn || ''}</div>
            
            <p style="color: var(--mh-text-secondary); font-size: 0.85rem; line-height: 1.5; margin-bottom: 1rem;">
              ${tool.description}
            </p>

            <div style="margin-bottom: 1rem;">
              <div style="font-size: 0.75rem; color: var(--mh-text-muted); text-transform: uppercase; font-weight: 600; margin-bottom: 0.35rem;">Kuantiti Diukur:</div>
              <div style="display: flex; gap: 0.35rem; flex-wrap: wrap;">
                ${(tool.measuredQuantities || []).map(q => `<span style="font-size: 0.72rem; background: rgba(255,255,255,0.08); padding: 2px 8px; border-radius: 4px; color: var(--mh-text-primary);">${q}</span>`).join('')}
              </div>
            </div>
          </div>

          <div style="border-top: 1px solid var(--mh-glass-border); padding-top: 1rem; display: flex; justify-content: space-between; align-items: center;">
            <span style="font-size: 0.75rem; color: ${isIdentified ? 'var(--mh-success)' : 'var(--mh-text-muted)'}; font-weight: 600;">
              <i class="fa-solid fa-${isIdentified ? 'check-circle' : 'circle'}"></i> ${isIdentified ? 'Diterokai' : 'Belum Diterokai'}
            </span>
            <button class="mh-btn mh-btn-primary mh-btn-sm btn-view-tool" data-tool-id="${tool.id}">
              Buka Hotspot <i class="fa-solid fa-arrow-right"></i>
            </button>
          </div>
        </div>
      `;
    });

    container.innerHTML = `
      <div style="margin-bottom: 2rem;">
        <span class="mh-badge" style="background: rgba(37, 99, 235, 0.2); color: var(--mh-primary-light);">KATALOG PERALATAN</span>
        <h2 style="font-size: 1.8rem; margin: 0.25rem 0 0.5rem 0;">Kenali Alat Pengukuran Elektrik & Elektronik</h2>
        <p style="color: var(--mh-text-secondary); max-width: 800px;">
          Pilih mana-mana alat untuk menerokai diagram interaktif, hotspot bahagian utama, SOP penggunaan, serta langkah keselamatan.
        </p>
      </div>

      <div class="tool-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 1.5rem;">
        ${cardsHtml}
      </div>
    `;

    container.querySelectorAll('.btn-view-tool').forEach(btn => {
      btn.addEventListener('click', () => {
        const toolId = btn.getAttribute('data-tool-id');
        openToolDetail(toolId);
      });
    });
  }

  // -------------------------------------------------------------------------
  // 3.4 TOOL DETAIL & INTERACTIVE HOTSPOT VIEW
  // -------------------------------------------------------------------------
  function openToolDetail(toolId) {
    const data = window.MH_DATA || {};
    const tool = (data.tools || []).find(t => t.id === toolId);
    if (!tool) return;

    if (!state.identifiedTools.includes(tool.id)) {
      state.identifiedTools.push(tool.id);
      addXP(10, `Menerokai alat: ${tool.name}`);
      saveState();
    }

    const container = document.getElementById('page-tool-detail');
    if (!container) return;

    const parts = tool.parts || [];

    // Hotspot points HTML
    let hotspotsHtml = '';
    parts.forEach((p, idx) => {
      const isLearned = state.hotspotsLearned.includes(`${tool.id}-${p.id || idx}`);
      const posX = p.x || (20 + (idx * 15) % 60);
      const posY = p.y || (20 + (idx * 20) % 60);

      hotspotsHtml += `
        <div class="hotspot-dot ${isLearned ? 'learned' : ''}" 
             style="position: absolute; left: ${posX}%; top: ${posY}%; transform: translate(-50%, -50%); width: 32px; height: 32px; border-radius: 50%; background: ${isLearned ? 'var(--mh-success)' : 'var(--mh-primary)'}; color: #fff; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 0.8rem; cursor: pointer; box-shadow: 0 0 15px currentColor; border: 2px solid #fff; z-index: 10;"
             data-part-idx="${idx}"
             title="${p.name}">
          ${idx + 1}
        </div>
      `;
    });

    container.innerHTML = `
      <div style="margin-bottom: 1.5rem;">
        <button id="btn-back-tools" class="mh-btn mh-btn-outline mh-btn-sm" style="margin-bottom: 1rem;">
          <i class="fa-solid fa-arrow-left"></i> Kembali ke Katalog Alat
        </button>
        
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem;">
          <div>
            <div style="display: flex; gap: 0.5rem; align-items: center;">
              <span class="mh-badge" style="background: ${tool.enrichment ? '#f59e0b' : 'rgba(37,99,235,0.2)'}; color: ${tool.enrichment ? '#000' : 'var(--mh-primary-light)'}; font-weight: 700;">
                ${tool.enrichment ? 'MODUL PENGAYAAN' : tool.category || 'SEE10123'}
              </span>
              <span class="mh-badge" style="background: rgba(255,255,255,0.1); color: var(--mh-text-secondary);">Tahap: ${tool.difficulty || 'Asas'}</span>
            </div>
            <h1 style="font-size: 2.2rem; margin: 0.35rem 0 0.15rem 0;">${tool.name}</h1>
            <div style="color: var(--mh-text-secondary); font-size: 1.1rem;">${tool.nameEn || ''}</div>
          </div>

          <div style="display: flex; gap: 0.75rem;">
            <button id="btn-try-simulator" class="mh-btn mh-btn-primary">
              <i class="fa-solid fa-gamepad"></i> Cuba Makmal Maya
            </button>
          </div>
        </div>
      </div>

      <!-- Main Detail Layout -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(360px, 1fr)); gap: 2rem; margin-bottom: 2rem;">
        
        <!-- Left: Interactive Hotspot Canvas/Board -->
        <div class="mh-card" style="padding: 1.5rem;">
          <h3 style="font-size: 1.15rem; margin-bottom: 0.75rem;"><i class="fa-solid fa-crosshairs" style="color: var(--mh-primary);"></i> Diagram Interaktif & Hotspot</h3>
          <p style="font-size: 0.85rem; color: var(--mh-text-secondary); margin-bottom: 1rem;">Klik pada nombor bernyala untuk mempelajari fungsi komponen dan mendapatkan XP!</p>
          
          <div class="hotspot-stage" style="position: relative; width: 100%; height: 360px; background: linear-gradient(180deg, #1e293b 0%, #0f172a 100%); border-radius: 14px; border: 2px dashed rgba(255,255,255,0.15); overflow: hidden; display: flex; align-items: center; justify-content: center;">
            <div style="font-size: 6rem; opacity: 0.2; user-select: none;">${tool.icon || '🎛️'}</div>
            ${hotspotsHtml}
          </div>

          <!-- Hotspot Description Card -->
          <div id="hotspot-info-box" style="margin-top: 1rem; padding: 1rem; background: rgba(255,255,255,0.03); border: 1px solid var(--mh-glass-border); border-radius: 10px; min-height: 80px;">
            <div style="font-size: 0.85rem; color: var(--mh-text-muted); font-style: italic;">Pilih mana-mana titik nombor pada diagram di atas untuk melihat butiran fungsi bahagian.</div>
          </div>
        </div>

        <!-- Right: Tool Knowledge Details -->
        <div style="display: flex; flex-direction: column; gap: 1.5rem;">
          
          <div class="mh-card" style="padding: 1.5rem;">
            <h3 style="font-size: 1.1rem; margin-bottom: 0.5rem;"><i class="fa-solid fa-circle-question" style="color: var(--mh-primary-light);"></i> Apakah Alat Ini?</h3>
            <p style="color: var(--mh-text-secondary); font-size: 0.9rem; line-height: 1.6; margin-bottom: 1rem;">${tool.description}</p>
            
            <h4 style="font-size: 0.95rem; margin-bottom: 0.35rem; color: var(--mh-text-primary);">Kuantiti yang Diukur:</h4>
            <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 1rem;">
              ${(tool.measuredQuantities || []).map(q => `<span class="mh-badge" style="background: rgba(37,99,235,0.2); color: var(--mh-primary-light);">${q}</span>`).join('')}
            </div>

            <h4 style="font-size: 0.95rem; margin-bottom: 0.35rem; color: var(--mh-text-primary);">Bilakah Alat Ini Digunakan?</h4>
            <p style="color: var(--mh-text-secondary); font-size: 0.88rem; line-height: 1.5;">${tool.whenToUse || 'Digunakan dalam amali dan ujian litar elektrik untuk penentukuran dan pengukuran parameter.'}</p>
          </div>

          <div class="mh-card" style="padding: 1.5rem; border-left: 4px solid var(--mh-danger);">
            <h3 style="font-size: 1.1rem; margin-bottom: 0.75rem; color: var(--mh-danger);"><i class="fa-solid fa-triangle-exclamation"></i> Langkah Keselamatan Utama</h3>
            <ul style="margin: 0; padding-left: 1.25rem; font-size: 0.88rem; color: var(--mh-text-secondary); line-height: 1.6;">
              ${(tool.safety || [
                'Pastikan julat (range) dilaras pada nilai maksimum sebelum mengukur nilai yang tidak diketahui.',
                'Jangan tukar kedudukan selektor julat semasa litar masih berarus.',
                'Sentiasa rujuk manual piawai alat sebelum memulakan amali.'
              ]).map(s => `<li>${s}</li>`).join('')}
            </ul>
          </div>

        </div>

      </div>

      <!-- Parts Table -->
      <div class="mh-card" style="padding: 1.5rem; margin-bottom: 2rem;">
        <h3 style="font-size: 1.2rem; margin-bottom: 1rem;"><i class="fa-solid fa-list-check" style="color: var(--mh-accent);"></i> Senarai Bahagian & Fungsi</h3>
        <div style="overflow-x: auto;">
          <table style="width: 100%; border-collapse: collapse; font-size: 0.9rem;">
            <thead>
              <tr style="border-bottom: 1px solid var(--mh-glass-border); text-align: left; color: var(--mh-text-muted);">
                <th style="padding: 10px;">No</th>
                <th style="padding: 10px;">Bahagian</th>
                <th style="padding: 10px;">Fungsi Utama</th>
              </tr>
            </thead>
            <tbody>
              ${parts.map((p, idx) => `
                <tr style="border-bottom: 1px solid rgba(255,255,255,0.05);">
                  <td style="padding: 10px; font-weight: bold; color: var(--mh-primary-light);">${idx + 1}</td>
                  <td style="padding: 10px; font-weight: 600; color: #fff;">${p.name}</td>
                  <td style="padding: 10px; color: var(--mh-text-secondary);">${p.function}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    // Hotspot interaction
    container.querySelectorAll('.hotspot-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        const pIdx = parseInt(dot.getAttribute('data-part-idx'), 10);
        const part = parts[pIdx];
        if (!part) return;

        const infoBox = container.querySelector('#hotspot-info-box');
        if (infoBox) {
          infoBox.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.25rem;">
              <h4 style="margin: 0; color: var(--mh-primary-light); font-size: 1rem;">${pIdx + 1}. ${part.name}</h4>
              <span class="mh-badge" style="background: rgba(16,185,129,0.2); color: var(--mh-success); font-size: 0.75rem;">+10 XP</span>
            </div>
            <p style="margin: 0; font-size: 0.88rem; color: var(--mh-text-primary); line-height: 1.5;">${part.function}</p>
          `;
        }

        const hotspotKey = `${tool.id}-${part.id || pIdx}`;
        if (!state.hotspotsLearned.includes(hotspotKey)) {
          state.hotspotsLearned.push(hotspotKey);
          dot.style.background = 'var(--mh-success)';
          addXP(10, `Mempelajari bahagian: ${part.name}`);
          saveState();
        }
      });
    });

    container.querySelector('#btn-back-tools').addEventListener('click', () => switchPage('page-kenali-alat'));
    container.querySelector('#btn-try-simulator').addEventListener('click', () => switchPage('page-simulasi'));

    switchPage('page-tool-detail');
  }

  // -------------------------------------------------------------------------
  // 3.5 PILIH ALAT (SCENARIOS) VIEW
  // -------------------------------------------------------------------------
  let currentScenarioIdx = 0;

  function renderScenarios() {
    const container = document.getElementById('page-pilih-alat');
    if (!container) return;

    const data = window.MH_DATA || {};
    const scenarios = data.scenarios || [];

    if (scenarios.length === 0) {
      container.innerHTML = '<p>Tiada senario tersedia buat masa ini.</p>';
      return;
    }

    const currentScenario = scenarios[currentScenarioIdx] || scenarios[0];
    const totalScenarios = scenarios.length;
    const answeredCount = Object.keys(state.answeredScenarios).length;

    container.innerHTML = `
      <div style="margin-bottom: 1.5rem;">
        <span class="mh-badge" style="background: rgba(239,68,68,0.2); color: var(--mh-danger);">MISSION: PILIH ALAT</span>
        <h2 style="font-size: 1.8rem; margin: 0.25rem 0 0.5rem 0;">Pilih Alat yang Betul Berdasarkan Situasi</h2>
        <p style="color: var(--mh-text-secondary);">
          Uji kecekapan anda memilih instrumen pengukuran yang selamat dan tepat untuk pelbagai senario makmal.
        </p>
      </div>

      <!-- Scenario Progress Bar -->
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; font-size: 0.85rem; color: var(--mh-text-secondary);">
        <span>Senario ${currentScenarioIdx + 1} daripada ${totalScenarios}</span>
        <span>Selesai: ${answeredCount}/${totalScenarios}</span>
      </div>
      <div class="mh-progress" style="height: 6px; background: rgba(255,255,255,0.1); border-radius: 3px; margin-bottom: 2rem; overflow: hidden;">
        <div style="width: ${Math.round(((currentScenarioIdx + 1) / totalScenarios) * 100)}%; height: 100%; background: var(--mh-gradient-primary);"></div>
      </div>

      <!-- Main Scenario Card -->
      <div class="mh-card" style="padding: 2rem; max-width: 800px; margin: 0 auto 2rem auto;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
          <span class="mh-badge" style="background: rgba(37,99,235,0.2); color: var(--mh-primary-light);">
            <i class="fa-solid fa-bolt"></i> ${currentScenario.clo || 'CLO1'}
          </span>
          <span class="mh-badge" style="background: rgba(245,158,11,0.2); color: var(--mh-accent);">
            +${currentScenario.xp || 15} XP
          </span>
        </div>

        <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--mh-glass-border); padding: 1.25rem; border-radius: 12px; margin-bottom: 1.5rem;">
          <h4 style="font-size: 0.9rem; color: var(--mh-text-muted); text-transform: uppercase; margin-bottom: 0.25rem;">Situasi Makmal:</h4>
          <p style="font-size: 1.1rem; color: #fff; font-weight: 500; margin: 0; line-height: 1.5;">${currentScenario.situation}</p>
        </div>

        <h3 style="font-size: 1.15rem; margin-bottom: 1.25rem;">${currentScenario.question}</h3>

        <!-- Choices -->
        <div class="scenario-options" style="display: flex; flex-direction: column; gap: 0.75rem; margin-bottom: 1.5rem;">
          ${(currentScenario.choices || []).map((ch, cIdx) => `
            <button class="mh-btn mh-btn-outline btn-scenario-choice" data-choice-id="${ch.id || cIdx}" data-correct="${ch.correct}" style="text-align: left; padding: 14px 18px; font-size: 0.95rem; display: flex; align-items: center; justify-content: space-between; width: 100%;">
              <span><strong>${String.fromCharCode(65 + cIdx)}.</strong> ${ch.text}</span>
              <i class="fa-regular fa-circle"></i>
            </button>
          `).join('')}
        </div>

        <!-- Feedback Container -->
        <div id="scenario-feedback" style="display: none; padding: 1.25rem; border-radius: 10px; margin-bottom: 1.5rem;"></div>

        <!-- Navigation buttons -->
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <button id="btn-prev-scenario" class="mh-btn mh-btn-outline" ${currentScenarioIdx === 0 ? 'disabled style="opacity:0.4;"' : ''}>
            <i class="fa-solid fa-chevron-left"></i> Senario Sebelumnya
          </button>
          <button id="btn-next-scenario" class="mh-btn mh-btn-primary">
            Senario Seterusnya <i class="fa-solid fa-chevron-right"></i>
          </button>
        </div>
      </div>
    `;

    // Choice handlers
    const feedbackBox = container.querySelector('#scenario-feedback');
    container.querySelectorAll('.btn-scenario-choice').forEach(btn => {
      btn.addEventListener('click', () => {
        const isCorrect = btn.getAttribute('data-correct') === 'true';

        container.querySelectorAll('.btn-scenario-choice').forEach(b => {
          b.disabled = true;
          if (b.getAttribute('data-correct') === 'true') {
            b.style.borderColor = 'var(--mh-success)';
            b.style.background = 'rgba(16,185,129,0.15)';
            b.querySelector('i').className = 'fa-solid fa-circle-check text-success';
          }
        });

        if (isCorrect) {
          btn.style.borderColor = 'var(--mh-success)';
          btn.style.background = 'rgba(16,185,129,0.2)';
          if (feedbackBox) {
            feedbackBox.style.display = 'block';
            feedbackBox.style.background = 'rgba(16,185,129,0.15)';
            feedbackBox.style.border = '1px solid var(--mh-success)';
            feedbackBox.innerHTML = `
              <div style="font-weight: 700; color: var(--mh-success); margin-bottom: 0.25rem;"><i class="fa-solid fa-circle-check"></i> BETUL! TAHNIAH!</div>
              <div style="font-size: 0.88rem; color: #fff;">${currentScenario.explanation}</div>
            `;
          }
          if (!state.answeredScenarios[currentScenario.id]) {
            state.answeredScenarios[currentScenario.id] = true;
            addXP(currentScenario.xp || 15, 'Menjawab senario makmal dengan betul');
          }
        } else {
          btn.style.borderColor = 'var(--mh-danger)';
          btn.style.background = 'rgba(239,68,68,0.2)';
          btn.querySelector('i').className = 'fa-solid fa-circle-xmark text-danger';
          if (feedbackBox) {
            feedbackBox.style.display = 'block';
            feedbackBox.style.background = 'rgba(239,68,68,0.15)';
            feedbackBox.style.border = '1px solid var(--mh-danger)';
            feedbackBox.innerHTML = `
              <div style="font-weight: 700; color: var(--mh-danger);"><i class="fa-solid fa-circle-xmark"></i> Kurang Tepat!</div>
              <div style="font-size: 0.88rem; color: #fff;">${currentScenario.explanation}</div>
            `;
          }
        }
      });
    });

    const btnPrev = container.querySelector('#btn-prev-scenario');
    if (btnPrev && currentScenarioIdx > 0) {
      btnPrev.addEventListener('click', () => {
        currentScenarioIdx--;
        renderScenarios();
      });
    }

    const btnNext = container.querySelector('#btn-next-scenario');
    if (btnNext) {
      btnNext.addEventListener('click', () => {
        if (currentScenarioIdx < totalScenarios - 1) {
          currentScenarioIdx++;
        } else {
          currentScenarioIdx = 0;
        }
        renderScenarios();
      });
    }
  }

  // -------------------------------------------------------------------------
  // 3.6 SOP LAB (STEP REORDERING) VIEW
  // -------------------------------------------------------------------------
  function renderSOPLab() {
    const container = document.getElementById('page-sop-lab');
    if (!container) return;

    const data = window.MH_DATA || {};
    const sopStepsData = data.sopSteps || {};
    const toolKeys = Object.keys(sopStepsData);

    const activeToolKey = toolKeys[0] || 'multimeter-digital';
    let currentSteps = [...(sopStepsData[activeToolKey] || [])];
    
    // Shuffle steps for the puzzle
    let shuffled = currentSteps.map((step, idx) => ({ step, originalIndex: idx }))
                               .sort(() => Math.random() - 0.5);

    container.innerHTML = `
      <div style="margin-bottom: 1.5rem;">
        <span class="mh-badge" style="background: rgba(16,185,129,0.2); color: var(--mh-success);">SOP & PROSEDUR STANDARD</span>
        <h2 style="font-size: 1.8rem; margin: 0.25rem 0 0.5rem 0;">Makmal SOP Pengukuran</h2>
        <p style="color: var(--mh-text-secondary); max-width: 800px;">
          Susun langkah-langkah penggunaan alatan mengikut turutan Prosedur Operasi Standard (SOP) yang selamat dan betul.
        </p>
      </div>

      <div class="mh-card" style="padding: 1.5rem; max-width: 850px; margin: 0 auto;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
          <h3 style="font-size: 1.15rem; margin: 0;">Susun Urutan SOP: <strong>Multimeter Digital</strong></h3>
          <span class="mh-badge" style="background: rgba(37,99,235,0.2); color: var(--mh-primary-light);">CLO 2 (P3)</span>
        </div>

        <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--mh-glass-border); padding: 10px 15px; border-radius: 8px; font-size: 0.8rem; color: var(--mh-text-muted); margin-bottom: 1.25rem;">
          <i class="fa-solid fa-circle-info"></i> <em>Contoh urutan pembelajaran; pelajar hendaklah sentiasa merujuk manual/SOP alat fizikal sebenar semasa amali.</em>
        </div>

        <div id="sop-sort-list" style="display: flex; flex-direction: column; gap: 0.5rem; margin-bottom: 1.5rem;">
          ${shuffled.map((item, idx) => `
            <div class="sop-draggable-item" data-orig-idx="${item.originalIndex}" style="display: flex; align-items: center; gap: 10px; background: rgba(30,41,59,0.8); border: 1px solid var(--mh-glass-border); padding: 12px 16px; border-radius: 8px; cursor: move; user-select: none;">
              <span style="color: var(--mh-text-muted);"><i class="fa-solid fa-grip-vertical"></i></span>
              <span class="step-num" style="background: var(--mh-primary); color: #fff; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; font-weight: bold;">${idx + 1}</span>
              <span style="font-size: 0.9rem; color: #fff; flex: 1;">${item.step}</span>
              <button class="btn-move-up mh-btn mh-btn-sm mh-btn-outline" style="padding: 4px 8px;"><i class="fa-solid fa-arrow-up"></i></button>
              <button class="btn-move-down mh-btn mh-btn-sm mh-btn-outline" style="padding: 4px 8px;"><i class="fa-solid fa-arrow-down"></i></button>
            </div>
          `).join('')}
        </div>

        <div id="sop-feedback" style="display: none; padding: 1rem; border-radius: 8px; margin-bottom: 1rem;"></div>

        <div style="display: flex; justify-content: space-between; align-items: center;">
          <button id="btn-reset-sop" class="mh-btn mh-btn-outline">
            <i class="fa-solid fa-rotate-right"></i> Reset Susunan
          </button>
          <button id="btn-check-sop" class="mh-btn mh-btn-success mh-btn-lg">
            <i class="fa-solid fa-check"></i> Semak Urutan SOP (+30 XP)
          </button>
        </div>
      </div>
    `;

    // Move buttons logic
    const list = container.querySelector('#sop-sort-list');
    function updateNumbers() {
      list.querySelectorAll('.sop-draggable-item').forEach((row, i) => {
        row.querySelector('.step-num').textContent = i + 1;
      });
    }

    container.querySelectorAll('.btn-move-up').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const item = e.target.closest('.sop-draggable-item');
        if (item.previousElementSibling) {
          list.insertBefore(item, item.previousElementSibling);
          updateNumbers();
        }
      });
    });

    container.querySelectorAll('.btn-move-down').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const item = e.target.closest('.sop-draggable-item');
        if (item.nextElementSibling) {
          list.insertBefore(item.nextElementSibling, item);
          updateNumbers();
        }
      });
    });

    container.querySelector('#btn-reset-sop').addEventListener('click', () => renderSOPLab());

    container.querySelector('#btn-check-sop').addEventListener('click', () => {
      const items = Array.from(list.querySelectorAll('.sop-draggable-item'));
      let correct = true;
      items.forEach((it, idx) => {
        const orig = parseInt(it.getAttribute('data-orig-idx'), 10);
        if (orig !== idx) correct = false;
      });

      const feedback = container.querySelector('#sop-feedback');
      feedback.style.display = 'block';

      if (correct) {
        feedback.style.background = 'rgba(16,185,129,0.15)';
        feedback.style.border = '1px solid var(--mh-success)';
        feedback.innerHTML = `
          <div style="font-weight: 700; color: var(--mh-success);"><i class="fa-solid fa-circle-check"></i> TAHNIAH! Urutan SOP adalah tepat mengikut manual piawai.</div>
        `;
        if (!state.sopCompleted[activeToolKey]) {
          state.sopCompleted[activeToolKey] = true;
          addXP(30, 'Menguasai urutan SOP Multimeter Digital');
        }
      } else {
        feedback.style.background = 'rgba(239,68,68,0.15)';
        feedback.style.border = '1px solid var(--mh-danger)';
        feedback.innerHTML = `
          <div style="font-weight: 700; color: var(--mh-danger);"><i class="fa-solid fa-triangle-exclamation"></i> Urutan belum tepat. Sila semak semula langkah keselamatan dan sambungan meter sebelum menyalakan litar.</div>
        `;
      }
    });
  }

  // -------------------------------------------------------------------------
  // 3.7 SIMULATORS PAGE VIEW
  // -------------------------------------------------------------------------
  function renderSimulatorsPage() {
    const container = document.getElementById('page-simulasi');
    if (!container) return;

    const simTabs = [
      { id: 'multimeter', label: 'Multimeter Digital', icon: '🎛️', className: 'MultimeterSim' },
      { id: 'oscilloscope', label: 'Osiloskop (Waveform)', icon: '📺', className: 'OscilloscopeSim' },
      { id: 'signalgen', label: 'Penjana Isyarat', icon: '📻', className: 'SignalGenSim' },
      { id: 'wheatstone', label: 'Tetimbang Wheatstone', icon: '⚖️', className: 'WheatstonesSim' },
      { id: 'clamp', label: 'Meter Pengapit (Clamp)', icon: '🧲', className: 'ClampMeterSim' },
      { id: 'analog', label: 'Multimeter Analog', icon: '⏱️', className: 'AnalogMeterSim' },
      { id: 'accuracy', label: 'Ketepatan & Ralat', icon: '🎯', className: 'AccuracyVisualizer' }
    ];

    container.innerHTML = `
      <div style="margin-bottom: 1.5rem;">
        <span class="mh-badge" style="background: rgba(245,158,11,0.2); color: var(--mh-accent);">VIRTUAL LAB</span>
        <h2 style="font-size: 1.8rem; margin: 0.25rem 0 0.5rem 0;">Makmal Pengukuran Maya</h2>
        <p style="color: var(--mh-text-secondary);">
          Pilih mana-mana alat pengukuran di bawah untuk menguji kawalan, tombol, skala dan mendapatkan bacaan secara interaktif.
        </p>
      </div>

      <!-- Simulator Selector Tabs -->
      <div style="display: flex; gap: 0.5rem; overflow-x: auto; padding-bottom: 0.75rem; margin-bottom: 1.5rem; border-bottom: 1px solid var(--mh-glass-border);">
        ${simTabs.map((tab, idx) => `
          <button class="mh-btn ${idx === 0 ? 'mh-btn-primary' : 'mh-btn-outline'} btn-sim-tab" data-sim-class="${tab.className}" data-sim-id="${tab.id}" style="white-space: nowrap;">
            <span>${tab.icon}</span> ${tab.label}
          </button>
        `).join('')}
      </div>

      <!-- Active Simulator Mount Container -->
      <div class="mh-card" style="padding: 2rem; min-height: 450px;">
        <div id="sim-active-mount"></div>
      </div>
    `;

    // Load initial simulator
    loadSimulator(simTabs[0].className, simTabs[0].id);

    // Tab switcher
    container.querySelectorAll('.btn-sim-tab').forEach(tabBtn => {
      tabBtn.addEventListener('click', () => {
        container.querySelectorAll('.btn-sim-tab').forEach(b => {
          b.className = 'mh-btn mh-btn-outline btn-sim-tab';
        });
        tabBtn.className = 'mh-btn mh-btn-primary btn-sim-tab';

        const simClass = tabBtn.getAttribute('data-sim-class');
        const simId = tabBtn.getAttribute('data-sim-id');
        loadSimulator(simClass, simId);
      });
    });
  }

  function loadSimulator(className, simId) {
    const mount = document.getElementById('sim-active-mount');
    if (!mount) return;

    if (activeSimInstance && typeof activeSimInstance.destroy === 'function') {
      try { activeSimInstance.destroy(); } catch (e) { }
    }
    mount.innerHTML = '';

    const SimConstruct = window.MH_SIMULATORS && window.MH_SIMULATORS[className];
    if (SimConstruct) {
      try {
        activeSimInstance = new SimConstruct('sim-active-mount');
      } catch (err) {
        mount.innerHTML = `<p style="color: var(--mh-danger);">Gagal memuatkan simulator: ${err.message}</p>`;
      }
    } else {
      mount.innerHTML = `<p style="color: var(--mh-text-muted);">Simulator sedang disediakan...</p>`;
    }
  }

  // -------------------------------------------------------------------------
  // 3.8 QUIZ ENGINE VIEW
  // -------------------------------------------------------------------------
  let currentQuizIdx = 0;
  let quizScore = 0;

  function renderQuizPage() {
    const container = document.getElementById('page-kuiz');
    if (!container) return;

    const data = window.MH_DATA || {};
    const quizzes = data.quizzes || [];

    if (quizzes.length === 0) {
      container.innerHTML = '<p>Tiada soalan kuiz tersedia.</p>';
      return;
    }

    const q = quizzes[currentQuizIdx] || quizzes[0];
    const totalQ = quizzes.length;

    container.innerHTML = `
      <div style="margin-bottom: 1.5rem;">
        <span class="mh-badge" style="background: rgba(37,99,235,0.2); color: var(--mh-primary-light);">PENILAIAN KENDIRI</span>
        <h2 style="font-size: 1.8rem; margin: 0.25rem 0 0.5rem 0;">Uji Minda — Bank Soalan SEE10123</h2>
        <p style="color: var(--mh-text-secondary);">Jawab soalan untuk mengukuhkan kefahaman teori, kaedah pengukuran, dan langkah keselamatan.</p>
      </div>

      <!-- Quiz Card -->
      <div class="mh-card" style="padding: 2rem; max-width: 800px; margin: 0 auto;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
          <span style="font-size: 0.85rem; color: var(--mh-text-secondary);">Soalan ${currentQuizIdx + 1} daripada ${totalQ}</span>
          <span class="mh-badge" style="background: rgba(37,99,235,0.2); color: var(--mh-primary-light);">${q.clo || 'CLO1'}</span>
        </div>

        <h3 style="font-size: 1.2rem; margin-bottom: 1.5rem; line-height: 1.5;">${q.question}</h3>

        <!-- Options -->
        <div style="display: flex; flex-direction: column; gap: 0.75rem; margin-bottom: 1.5rem;">
          ${(q.options || []).map((opt, oIdx) => `
            <button class="mh-btn mh-btn-outline btn-quiz-opt" data-opt-idx="${oIdx}" style="text-align: left; padding: 14px 18px; font-size: 0.95rem; width: 100%;">
              <strong>${String.fromCharCode(65 + oIdx)}.</strong> ${opt}
            </button>
          `).join('')}
        </div>

        <div id="quiz-feedback" style="display: none; padding: 1.25rem; border-radius: 10px; margin-bottom: 1.5rem;"></div>

        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span style="font-size: 0.85rem; color: var(--mh-accent); font-weight: bold;">+10 XP bagi jawapan tepat</span>
          <button id="btn-next-quiz" class="mh-btn mh-btn-primary" style="display: none;">
            Soalan Seterusnya <i class="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      </div>
    `;

    const feedback = container.querySelector('#quiz-feedback');
    const btnNext = container.querySelector('#btn-next-quiz');

    container.querySelectorAll('.btn-quiz-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        const selectedIdx = parseInt(btn.getAttribute('data-opt-idx'), 10);
        const isCorrect = selectedIdx === q.correctAnswer;

        container.querySelectorAll('.btn-quiz-opt').forEach(b => {
          b.disabled = true;
          const bIdx = parseInt(b.getAttribute('data-opt-idx'), 10);
          if (bIdx === q.correctAnswer) {
            b.style.borderColor = 'var(--mh-success)';
            b.style.background = 'rgba(16,185,129,0.2)';
          }
        });

        feedback.style.display = 'block';
        if (isCorrect) {
          btn.style.borderColor = 'var(--mh-success)';
          feedback.style.background = 'rgba(16,185,129,0.15)';
          feedback.style.border = '1px solid var(--mh-success)';
          feedback.innerHTML = `
            <div style="font-weight: 700; color: var(--mh-success);"><i class="fa-solid fa-circle-check"></i> TEPAT SEKALI!</div>
            <div style="font-size: 0.88rem; color: #fff; margin-top: 4px;">${q.explanation || ''}</div>
          `;
          addXP(10, 'Menjawab kuiz dengan betul');
        } else {
          btn.style.borderColor = 'var(--mh-danger)';
          btn.style.background = 'rgba(239,68,68,0.2)';
          feedback.style.background = 'rgba(239,68,68,0.15)';
          feedback.style.border = '1px solid var(--mh-danger)';
          feedback.innerHTML = `
            <div style="font-weight: 700; color: var(--mh-danger);"><i class="fa-solid fa-circle-xmark"></i> Kurang Tepat.</div>
            <div style="font-size: 0.88rem; color: #fff; margin-top: 4px;">${q.explanation || ''}</div>
          `;
        }

        btnNext.style.display = 'inline-flex';
      });
    });

    btnNext.addEventListener('click', () => {
      if (currentQuizIdx < totalQ - 1) {
        currentQuizIdx++;
      } else {
        currentQuizIdx = 0;
      }
      renderQuizPage();
    });
  }

  // -------------------------------------------------------------------------
  // 3.9 FINAL CHALLENGE VIEW
  // -------------------------------------------------------------------------
  function renderFinalChallenge() {
    const container = document.getElementById('page-cabaran');
    if (!container) return;

    container.innerHTML = `
      <div style="margin-bottom: 2rem; text-align: center; max-width: 750px; margin: 0 auto 2rem auto;">
        <span class="mh-badge" style="background: rgba(245,158,11,0.2); color: var(--mh-accent); font-weight: 700;">CABARAN KEMUNCAK</span>
        <h1 style="font-size: 2.4rem; margin: 0.5rem 0;">MEASUREMENT MASTER CHALLENGE</h1>
        <p style="color: var(--mh-text-secondary); font-size: 1rem;">
          Uji tahap kemahiran anda merentasi 10 cabaran amali terperinci (Pemilihan alat, julat, terminal sambungan, dan pengiraan nilai).
        </p>
      </div>

      <div class="mh-card" style="padding: 2.5rem; max-width: 800px; margin: 0 auto; text-align: center;">
        <div style="font-size: 4rem; margin-bottom: 1rem;">🏆</div>
        <h3 style="font-size: 1.5rem; margin-bottom: 0.5rem;">Sedia Menyahut Cabaran?</h3>
        <p style="color: var(--mh-text-secondary); margin-bottom: 1.5rem; max-width: 550px; margin-left: auto; margin-right: auto;">
          Skor 90% ke atas melayakkan anda menerima lencana <strong>MEASUREMENT MASTER</strong> dan status Lab Ready!
        </p>

        <div style="display: flex; justify-content: center; gap: 1rem;">
          <button id="btn-start-fc" class="mh-btn mh-btn-warning mh-btn-lg" style="color: #000; font-weight: 700; padding: 14px 28px;">
            Mula Cabaran Sekarang <i class="fa-solid fa-play"></i>
          </button>
        </div>
      </div>
    `;

    const btnStart = container.querySelector('#btn-start-fc');
    if (btnStart) {
      btnStart.addEventListener('click', () => {
        showToast('Cabaran Bermula!', 'Selesaikan 10 soalan senario', 'info');
        switchPage('page-pilih-alat');
      });
    }
  }

  // -------------------------------------------------------------------------
  // 3.10 KEMAJUAN (STUDENT PROGRESS) VIEW
  // -------------------------------------------------------------------------
  function renderProgressPage() {
    const container = document.getElementById('page-kemajuan');
    if (!container) return;

    const data = window.MH_DATA || {};
    const modules = data.modules || [];
    const badges = data.badges || [];

    container.innerHTML = `
      <div style="margin-bottom: 2rem;">
        <span class="mh-badge" style="background: rgba(37,99,235,0.2); color: var(--mh-primary-light);">REKOD PEMBELAJARAN</span>
        <h2 style="font-size: 1.8rem; margin: 0.25rem 0 0.5rem 0;">Kemajuan & Pencapaian Saya</h2>
        <p style="color: var(--mh-text-secondary);">Pantau perkembangan penguasaan topik dan lencana yang telah anda kumpulkan.</p>
      </div>

      <!-- Weak Topic Alert Box -->
      <div class="mh-card" style="border-left: 4px solid var(--mh-warning); padding: 1.25rem; margin-bottom: 2rem; background: rgba(245,158,11,0.08);">
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
          <div>
            <h4 style="margin: 0 0 0.25rem 0; color: var(--mh-accent); font-size: 1rem;"><i class="fa-solid fa-triangle-exclamation"></i> Pengesanan Topik Perlu Pengukuhan:</h4>
            <p style="margin: 0; font-size: 0.88rem; color: var(--mh-text-primary);">
              Berdasarkan aktiviti terkini, anda dicadangkan mengulang kaji: <strong>${state.weakTopics.join(', ')}</strong>
            </p>
          </div>
          <button id="btn-retry-weak" class="mh-btn mh-btn-warning mh-btn-sm" style="color: #000; font-weight: 700;">
            Ulang Kaji Topik
          </button>
        </div>
      </div>

      <!-- Modules Progress List -->
      <div class="mh-card" style="padding: 1.5rem; margin-bottom: 2rem;">
        <h3 style="font-size: 1.2rem; margin-bottom: 1.25rem;">Penguasaan Silibus Mengikut Modul</h3>
        <div style="display: flex; flex-direction: column; gap: 1rem;">
          ${modules.map(m => {
            const isComp = state.completedModules.includes(m.id);
            return `
              <div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 0.35rem; font-size: 0.9rem;">
                  <span>${m.icon || '📘'} <strong>${m.title}</strong></span>
                  <span style="color: ${isComp ? 'var(--mh-success)' : 'var(--mh-text-muted)'}; font-weight: bold;">
                    ${isComp ? '100% (Selesai)' : '0%'}
                  </span>
                </div>
                <div class="mh-progress" style="height: 8px; background: rgba(255,255,255,0.08); border-radius: 4px; overflow: hidden;">
                  <div style="width: ${isComp ? '100%' : '0%'}; height: 100%; background: ${isComp ? 'var(--mh-gradient-success)' : 'var(--mh-gradient-primary)'};"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Badges Showcase -->
      <div class="mh-card" style="padding: 1.5rem;">
        <h3 style="font-size: 1.2rem; margin-bottom: 1.25rem;">Koleksi Lencana (${state.badges.length} / ${badges.length})</h3>
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 1rem;">
          ${badges.map(b => {
            const unlocked = state.badges.includes(b.id);
            return `
              <div style="padding: 1rem; border-radius: 12px; background: ${unlocked ? 'rgba(37,99,235,0.15)' : 'rgba(255,255,255,0.03)'}; border: 1px solid ${unlocked ? 'var(--mh-primary)' : 'var(--mh-glass-border)'}; text-align: center; opacity: ${unlocked ? '1' : '0.4'};">
                <div style="font-size: 2.5rem; margin-bottom: 0.5rem;">${b.icon}</div>
                <div style="font-weight: 700; font-size: 0.9rem; margin-bottom: 0.25rem;">${b.name}</div>
                <div style="font-size: 0.75rem; color: var(--mh-text-muted);">${b.description}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    const btnRetry = container.querySelector('#btn-retry-weak');
    if (btnRetry) {
      btnRetry.addEventListener('click', () => switchPage('page-simulasi'));
    }
  }

  // -------------------------------------------------------------------------
  // 3.11 PENSYARAH (LECTURER DASHBOARD) VIEW
  // -------------------------------------------------------------------------
  function renderLecturerDashboard() {
    const container = document.getElementById('page-pensyarah');
    if (!container) return;

    const data = window.MH_DATA || {};
    const students = data.sampleStudents || [];

    container.innerHTML = `
      <div style="margin-bottom: 2rem;">
        <span class="mh-badge" style="background: rgba(124,58,237,0.2); color: #a78bfa;">PANEL KAWALAN PENSYARAH</span>
        <h2 style="font-size: 1.8rem; margin: 0.25rem 0 0.5rem 0;">Analisis Prestasi Kelas — SEE10123</h2>
        <p style="color: var(--mh-text-secondary);">Pantau pencapaian CLO, purata markah amali, dan kenal pasti topik yang memerlukan intervensi.</p>
      </div>

      <!-- Metric Cards -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 2rem;">
        <div class="mh-card" style="padding: 1.25rem;">
          <div style="font-size: 0.8rem; color: var(--mh-text-secondary); text-transform: uppercase;">Jumlah Pelajar</div>
          <div style="font-size: 2rem; font-weight: 700; color: #fff; margin: 0.25rem 0;">${students.length}</div>
          <div style="font-size: 0.75rem; color: var(--mh-success);">100% Aktif Minggu Ini</div>
        </div>
        <div class="mh-card" style="padding: 1.25rem;">
          <div style="font-size: 0.8rem; color: var(--mh-text-secondary); text-transform: uppercase;">Purata Kemajuan</div>
          <div style="font-size: 2rem; font-weight: 700; color: var(--mh-primary-light); margin: 0.25rem 0;">73%</div>
          <div style="font-size: 0.75rem; color: var(--mh-text-muted);">Silibus Terliput</div>
        </div>
        <div class="mh-card" style="padding: 1.25rem;">
          <div style="font-size: 0.8rem; color: var(--mh-text-secondary); text-transform: uppercase;">Purata Kuiz</div>
          <div style="font-size: 2rem; font-weight: 700; color: var(--mh-success); margin: 0.25rem 0;">79.5%</div>
          <div style="font-size: 0.75rem; color: var(--mh-success);">Melepasi Aras C2</div>
        </div>
        <div class="mh-card" style="padding: 1.25rem;">
          <div style="font-size: 0.8rem; color: var(--mh-text-secondary); text-transform: uppercase;">Kadar Kelulusan SOP</div>
          <div style="font-size: 2rem; font-weight: 700; color: var(--mh-accent); margin: 0.25rem 0;">88%</div>
          <div style="font-size: 0.75rem; color: var(--mh-text-muted);">Amali Maya</div>
        </div>
      </div>

      <!-- CLO Achievement Breakdown -->
      <div class="mh-card" style="padding: 1.5rem; margin-bottom: 2rem;">
        <h3 style="font-size: 1.15rem; margin-bottom: 1rem;">Pencapaian Course Learning Outcomes (CLO)</h3>
        <div style="display: flex; flex-direction: column; gap: 1rem;">
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 0.85rem; margin-bottom: 0.25rem;">
              <span><strong>CLO 1:</strong> Menjelaskan penggunaan alat pengukuran (C2, PLO1)</span>
              <span style="font-weight: bold; color: var(--mh-success);">82%</span>
            </div>
            <div class="mh-progress" style="height: 8px; background: rgba(255,255,255,0.08); border-radius: 4px; overflow: hidden;">
              <div style="width: 82%; height: 100%; background: var(--mh-gradient-success);"></div>
            </div>
          </div>
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 0.85rem; margin-bottom: 0.25rem;">
              <span><strong>CLO 2:</strong> Mengikuti manual piawaian SOP alatan (P3, PLO2)</span>
              <span style="font-weight: bold; color: var(--mh-primary-light);">74%</span>
            </div>
            <div class="mh-progress" style="height: 8px; background: rgba(255,255,255,0.08); border-radius: 4px; overflow: hidden;">
              <div style="width: 74%; height: 100%; background: var(--mh-gradient-primary);"></div>
            </div>
          </div>
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 0.85rem; margin-bottom: 0.25rem;">
              <span><strong>CLO 3:</strong> Mengamalkan kerja berpasukan semasa amali (A2, PLO9)</span>
              <span style="font-weight: bold; color: var(--mh-accent);">88%</span>
            </div>
            <div class="mh-progress" style="height: 8px; background: rgba(255,255,255,0.08); border-radius: 4px; overflow: hidden;">
              <div style="width: 88%; height: 100%; background: var(--mh-gradient-accent);"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Student Table -->
      <div class="mh-card" style="padding: 1.5rem;">
        <h3 style="font-size: 1.15rem; margin-bottom: 1rem;">Senarai Prestasi Pelajar</h3>
        <div style="overflow-x: auto;">
          <table style="width: 100%; border-collapse: collapse; font-size: 0.88rem;">
            <thead>
              <tr style="border-bottom: 1px solid var(--mh-glass-border); text-align: left; color: var(--mh-text-muted);">
                <th style="padding: 10px;">Nama Pelajar</th>
                <th style="padding: 10px;">Kemajuan</th>
                <th style="padding: 10px;">Mata XP</th>
                <th style="padding: 10px;">Purata Skor</th>
                <th style="padding: 10px;">Modul Selesai</th>
                <th style="padding: 10px;">Topik Lemah</th>
                <th style="padding: 10px;">Aktiviti Akhir</th>
              </tr>
            </thead>
            <tbody>
              ${students.map(s => `
                <tr style="border-bottom: 1px solid rgba(255,255,255,0.05);">
                  <td style="padding: 10px; font-weight: 600; color: #fff;">${s.name}</td>
                  <td style="padding: 10px;">${s.progress}%</td>
                  <td style="padding: 10px; color: var(--mh-accent); font-weight: bold;">${s.xp} XP</td>
                  <td style="padding: 10px; color: var(--mh-success);">${s.avgScore}%</td>
                  <td style="padding: 10px;">${s.modulesCompleted}/${s.totalModules}</td>
                  <td style="padding: 10px; color: ${s.weakTopic === '-' ? 'var(--mh-text-muted)' : 'var(--mh-warning)'};">${s.weakTopic}</td>
                  <td style="padding: 10px; color: var(--mh-text-muted); font-size: 0.8rem;">${s.lastActivity}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // 3.12 AI TUTOR VIEW
  // -------------------------------------------------------------------------
  function renderAITutor() {
    const container = document.getElementById('page-ai-tutor');
    if (!container) return;

    container.innerHTML = `
      <div style="margin-bottom: 1.5rem;">
        <span class="mh-badge" style="background: rgba(37,99,235,0.2); color: var(--mh-primary-light);"><i class="fa-solid fa-robot"></i> SMART HELP</span>
        <h2 style="font-size: 1.8rem; margin: 0.25rem 0 0.5rem 0;">Ask Measurement Tutor</h2>
        <p style="color: var(--mh-text-secondary);">Tanya sebarang soalan berkaitan alat pengukuran elektrik & elektronik SEE10123.</p>
      </div>

      <div class="mh-card" style="display: flex; flex-direction: column; height: 580px; max-width: 850px; margin: 0 auto; padding: 0; overflow: hidden;">
        
        <!-- Chat message area -->
        <div id="tutor-chat-messages" style="flex: 1; overflow-y: auto; padding: 1.5rem; display: flex; flex-direction: column; gap: 1rem;">
          <div style="display: flex; gap: 10px; align-items: flex-start;">
            <div style="width: 36px; height: 36px; border-radius: 50%; background: var(--mh-primary); display: flex; align-items: center; justify-content: center; color: #fff;">
              <i class="fa-solid fa-robot"></i>
            </div>
            <div style="background: rgba(30,41,59,0.9); border: 1px solid var(--mh-glass-border); padding: 12px 16px; border-radius: 12px; max-width: 80%; font-size: 0.9rem; line-height: 1.5; color: #fff;">
              Hai ${state.user.name || 'Pelajar'}! Saya Tutor Pintar Measurement Hub. Anda boleh bertanya soalan mengenai konsep pengukuran, fungsi osiloskop, multimeter, atau cara kiraan ralat.
            </div>
          </div>
        </div>

        <!-- Quick Prompt Chips -->
        <div style="padding: 10px 1.5rem; background: rgba(15,23,42,0.6); border-top: 1px solid var(--mh-glass-border); display: flex; gap: 0.5rem; overflow-x: auto;">
          <button class="tutor-chip mh-btn mh-btn-sm mh-btn-outline" style="white-space: nowrap; font-size: 0.75rem;">Apakah perbezaan accuracy dan precision?</button>
          <button class="tutor-chip mh-btn mh-btn-sm mh-btn-outline" style="white-space: nowrap; font-size: 0.75rem;">Kenapa voltmeter dipasang selari?</button>
          <button class="tutor-chip mh-btn mh-btn-sm mh-btn-outline" style="white-space: nowrap; font-size: 0.75rem;">Formula Tetimbang Wheatstone</button>
        </div>

        <!-- Input area -->
        <div style="padding: 1rem 1.5rem; background: rgba(15,23,42,0.9); border-top: 1px solid var(--mh-glass-border); display: flex; gap: 0.75rem;">
          <input type="text" id="tutor-input-text" class="mh-input" placeholder="Tanya soalan anda di sini..." style="flex: 1;">
          <button id="btn-tutor-send" class="mh-btn mh-btn-primary">
            <i class="fa-solid fa-paper-plane"></i> Hantar
          </button>
        </div>

      </div>
    `;

    const chatArea = container.querySelector('#tutor-chat-messages');
    const inputEl = container.querySelector('#tutor-input-text');
    const sendBtn = container.querySelector('#btn-tutor-send');

    function appendMessage(text, isUser = false) {
      const msg = document.createElement('div');
      msg.style.cssText = `display: flex; gap: 10px; align-items: flex-start; ${isUser ? 'flex-direction: row-reverse;' : ''}`;
      msg.innerHTML = `
        <div style="width: 36px; height: 36px; border-radius: 50%; background: ${isUser ? 'var(--mh-secondary)' : 'var(--mh-primary)'}; display: flex; align-items: center; justify-content: center; color: #fff; flex-shrink: 0;">
          <i class="fa-solid fa-${isUser ? 'user' : 'robot'}"></i>
        </div>
        <div style="background: ${isUser ? 'var(--mh-primary)' : 'rgba(30,41,59,0.9)'}; border: 1px solid ${isUser ? 'var(--mh-primary-dark)' : 'var(--mh-glass-border)'}; padding: 12px 16px; border-radius: 12px; max-width: 80%; font-size: 0.9rem; line-height: 1.5; color: #fff;">
          ${text}
        </div>
      `;
      chatArea.appendChild(msg);
      chatArea.scrollTop = chatArea.scrollHeight;
    }

    function processQuestion(query) {
      appendMessage(query, true);
      const qLower = query.toLowerCase();

      setTimeout(() => {
        let answer = "Maaf, saya tidak menjumpai jawapan khusus bagi topik tersebut dalam skop SEE10123. Sila rujuk manual piawai atau pensyarah anda.";

        if (qLower.includes('accuracy') || qLower.includes('precision') || qLower.includes('kejituan') || qLower.includes('kepersisan')) {
          answer = "<strong>Kejituan (Accuracy):</strong> Sejauh mana nilai ukuran menghampiri nilai sebenar (true value).<br><br><strong>Kepersisan (Precision):</strong> Kebolehulangan bacaan yang sama apabila ukuran diulang dalam keadaan yang serupa.";
        } else if (qLower.includes('selari') || qLower.includes('voltmeter') || qLower.includes('voltan')) {
          answer = "Voltmeter mesti disambung secara <strong>SELARI (Parallel)</strong> dengan komponen kerana ia mempunyai rintangan dalaman yang sangat tinggi (ideal = infiniti) untuk mengelakkan arus litar daripada berkurang.";
        } else if (qLower.includes('wheatstone') || qLower.includes('tetimbang')) {
          answer = "Formula Tetimbang Wheatstone dalam keadaan seimbang (keadaan nol):<br><strong>Rx = (R2 × R3) / R1</strong><br>Arus pada galvanometer ketika seimbang ialah sifar (Ig = 0).";
        } else if (qLower.includes('clamp') || qLower.includes('pengapit')) {
          answer = "<strong>Meter Pengapit (Clamp Meter):</strong> Digunakan untuk mengukur arus ulang alik (AC) tanpa perlu memotong atau menyentuh konduktor litar secara langsung, menggunakan prinsip aruhan magnet transformer arus.";
        } else if (qLower.includes('lcr')) {
          answer = "<em>(Nota: Modul Pengayaan)</em><br><strong>LCR Meter</strong> digunakan untuk mengukur Induktans (L), Kapasitans (C), dan Rintangan (R) pada frekuensi ujian tertentu.";
        }

        appendMessage(answer, false);
      }, 500);
    }

    sendBtn.addEventListener('click', () => {
      const txt = inputEl.value.trim();
      if (txt) {
        processQuestion(txt);
        inputEl.value = '';
      }
    });

    inputEl.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        const txt = inputEl.value.trim();
        if (txt) {
          processQuestion(txt);
          inputEl.value = '';
        }
      }
    });

    container.querySelectorAll('.tutor-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        processQuestion(chip.textContent.trim());
      });
    });
  }

  // =========================================================================
  // 4. ONBOARDING & LOGIN LOGIC
  // =========================================================================
  function initAuthAndEvents() {
    const loginForm = document.getElementById('login-form');
    const nameInput = document.getElementById('name-input');
    const roleButtons = document.querySelectorAll('.role-toggle button');
    let selectedRole = 'student';

    roleButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        roleButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedRole = btn.getAttribute('data-role');
      });
    });

    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const userName = nameInput.value.trim();
        if (!userName) return;

        state.user.name = userName;
        state.user.role = selectedRole;
        state.user.loggedIn = true;
        saveState();

        document.getElementById('page-login').classList.remove('active');
        document.getElementById('page-login').style.display = 'none';

        if (state.user.firstTime && selectedRole === 'student') {
          showOnboarding();
        } else {
          document.getElementById('app-shell').style.display = 'flex';
          updateUserHeader();
          switchPage(selectedRole === 'lecturer' ? 'page-pensyarah' : 'page-dashboard');
        }
      });
    }

    // Sidebar & Mobile Nav clicks
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const pageId = item.getAttribute('data-page');
        if (pageId) switchPage(pageId);
      });
    });

    // Logout
    const btnLogout = document.getElementById('btn-logout');
    if (btnLogout) {
      btnLogout.addEventListener('click', () => {
        state.user.loggedIn = false;
        saveState();
        document.getElementById('app-shell').style.display = 'none';
        document.getElementById('page-login').style.display = 'block';
        document.getElementById('page-login').classList.add('active');
      });
    }

    // Global Simulator Events listener
    document.addEventListener('sim-complete', (e) => {
      const { simType, score, xp } = e.detail || {};
      state.simCompleted[simType] = true;
      addXP(xp || 25, `Menyiapkan amali simulator ${simType}`);
      saveState();
    });
  }

  function showOnboarding() {
    const modal = document.getElementById('onboarding-modal');
    if (!modal) return;
    modal.style.display = 'flex';

    let currentStep = 1;
    const totalSteps = 5;

    const btnBack = document.getElementById('btn-onboard-back');
    const btnNext = document.getElementById('btn-onboard-next');
    const btnStart = document.getElementById('btn-onboard-start');
    const dots = document.querySelectorAll('.onboarding-dot');

    function updateStep(step) {
      currentStep = step;
      document.querySelectorAll('.onboarding-step').forEach((s, idx) => {
        s.classList.toggle('active', idx + 1 === currentStep);
      });
      dots.forEach((d, idx) => {
        d.classList.toggle('active', idx + 1 === currentStep);
      });

      if (btnBack) btnBack.style.visibility = currentStep === 1 ? 'hidden' : 'visible';
      if (btnNext) btnNext.style.display = currentStep === totalSteps ? 'none' : 'inline-block';
      if (btnStart) btnStart.style.display = currentStep === totalSteps ? 'inline-block' : 'none';
    }

    if (btnNext) {
      btnNext.addEventListener('click', () => {
        if (currentStep < totalSteps) updateStep(currentStep + 1);
      });
    }

    if (btnBack) {
      btnBack.addEventListener('click', () => {
        if (currentStep > 1) updateStep(currentStep - 1);
      });
    }

    if (btnStart) {
      btnStart.addEventListener('click', () => {
        modal.style.display = 'none';
        state.user.firstTime = false;
        saveState();
        document.getElementById('app-shell').style.display = 'flex';
        updateUserHeader();
        switchPage('page-dashboard');
        showToast('Selamat Datang!', 'Misi 01: Kenali 5 alat telah diaktifkan!', 'info');
      });
    }
  }

  // =========================================================================
  // 5. BOOTSTRAP APPLICATION
  // =========================================================================
  window.addEventListener('DOMContentLoaded', () => {
    initAuthAndEvents();

    if (state.user && state.user.loggedIn && state.user.name) {
      document.getElementById('page-login').classList.remove('active');
      document.getElementById('page-login').style.display = 'none';
      document.getElementById('app-shell').style.display = 'flex';
      updateUserHeader();
      switchPage(state.user.role === 'lecturer' ? 'page-pensyarah' : 'page-dashboard');
    }
  });

})();
