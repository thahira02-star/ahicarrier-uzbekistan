// Mobile/Tablet navigation drawer toggle
(function () {
  const header = document.querySelector('.main-nav');
  const toggleBtn = document.getElementById('navToggleBtn');
  if (!header || !toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    const isOpen = header.classList.toggle('is-open');
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
  });

  header.querySelectorAll('nav a').forEach((link) => {
    link.addEventListener('click', () => {
      header.classList.remove('is-open');
      toggleBtn.setAttribute('aria-expanded', 'false');
    });
  });
})();

// Guided system finder (#selector — Version A)
const selectorCatalog = [
  { id: '150', name: 'Vitocal 150-A', type: 'Heat pump', seg: 'Residential', image: 'assets/vitocal-150-a.avif', benefit: 'Built for modernisation, works with existing radiators', key: '2.6 to 14.9 kW · COP up to 5.0' },
  { id: '151', name: 'Vitocal 151-A', type: 'Heat pump', seg: 'Residential', image: 'assets/Vitocal-151-A', benefit: 'Compact air-to-water heat pump with integrated cylinder', key: 'Residential · High seasonal efficiency' },
  { id: '250', name: 'Vitocal 250-A', type: 'Heat pump', seg: 'Light commercial', image: 'assets/Vitocal-250-A.avif', benefit: 'Efficient heating and hot water for light commercial buildings', key: 'Light commercial · Up to 70 °C flow' },
  { id: '252', name: 'Vitocal 252-A', type: 'Heat pump', seg: 'Commercial', image: 'assets/Vitocal-252-A-Viessmann.jpg', benefit: 'Flexible, energy-efficient heating for commercial buildings', key: 'Commercial · Modular cascade ready' },
  { id: '200W', name: 'Vitodens 200-W', type: 'Boiler', seg: 'Residential', benefit: 'Wall-mounted gas condensing boiler for homes and apartments', key: 'High-efficiency condensing · MatriX-Plus' }
];
const recommendedOrder = ['150', '250', '252', '151', '200W'];

let finderVariation = 1;
let selectorAnswers = { building: null, need: null, existing: null, needV2: null };
let selectorLabels = { building: null, need: null, existing: null, needV2: null };
let selectorStep = 1;
let autoAdvanceTimer = null;
const q1 = document.getElementById('q1');
const q2 = document.getElementById('q2');
const q3 = document.getElementById('q3');
const q2v2 = document.getElementById('q2v2');
const resultBox = document.getElementById('resultBox');
const stepsBar = document.getElementById('stepsBar');
const stepItem3 = document.getElementById('stepItem3');
const summaryLabel2 = document.getElementById('summaryLabel2');
const finderLeadText = document.getElementById('finderLeadText');
const finderStageWrap = document.getElementById('finderStageWrap');
const selectorCard = document.querySelector('#selector .selector');
const finderVar1Btn = document.getElementById('finderVar1Btn');
const finderVar2Btn = document.getElementById('finderVar2Btn');
const finderVar3Btn = document.getElementById('finderVar3Btn');
const finderVar4Btn = document.getElementById('finderVar4Btn');
const progressWrap = document.getElementById('finderProgressWrap');
const progressFill = document.getElementById('finderProgressFill');
const railProgressEl = document.getElementById('finderRailProgress');
const stepCountEl = document.getElementById('finderStepCount');
const stepHintEl = document.getElementById('finderStepHint');
const resultCountBadge = document.getElementById('resultCountBadge');
const resultListEl = document.getElementById('resultList');
const resultPrevBtn = document.getElementById('resultPrev');
const resultNextBtn = document.getElementById('resultNext');

function updateResultArrows() {
  if (!resultListEl || !resultPrevBtn || !resultNextBtn) return;
  const isMobile = window.innerWidth <= 560;
  const count = resultListEl.children.length;
  if (!isMobile || count <= 1) {
    resultPrevBtn.hidden = true;
    resultNextBtn.hidden = true;
    return;
  }
  resultPrevBtn.hidden = false;
  resultNextBtn.hidden = false;
  resultPrevBtn.disabled = resultListEl.scrollLeft <= 1;
  resultNextBtn.disabled = resultListEl.scrollLeft + resultListEl.clientWidth >= resultListEl.scrollWidth - 1;
}

if (resultPrevBtn && resultNextBtn && resultListEl) {
  resultPrevBtn.addEventListener('click', () => {
    const step = resultListEl.clientWidth + 12;
    resultListEl.scrollBy({ left: -step, behavior: 'smooth' });
  });
  resultNextBtn.addEventListener('click', () => {
    const step = resultListEl.clientWidth + 12;
    resultListEl.scrollBy({ left: step, behavior: 'smooth' });
  });
  resultListEl.addEventListener('scroll', updateResultArrows, { passive: true });
  window.addEventListener('resize', updateResultArrows);
}

function getActiveConfig() {
  return {
    totalSteps: 3,
    keyFor: ['building', 'needV2', null],
    stepHints: ['Property profile', 'Comfort goal', 'Best match'],
    defaultSummaryText: ['Choose property type', 'Select comfort need', 'View recom\u00ADmendations']
  };
}

function getMatchingSystems() {
  let matches = selectorAnswers.building
    ? selectorCatalog.filter((p) => p.seg === selectorAnswers.building)
    : selectorCatalog.slice();
  if (selectorAnswers.needV2 === 'boiler') {
    const boilers = matches.filter((p) => p.type === 'Boiler');
    if (boilers.length) matches = boilers;
  } else if (selectorAnswers.needV2 === 'heatpump' || selectorAnswers.needV2 === 'retrofit') {
    matches = matches.filter((p) => p.type === 'Heat pump');
  } else if (selectorAnswers.needV2 === 'cascade') {
    const commercialMatches = selectorCatalog.filter((p) => p.id === '252' || p.id === '250');
    if (matches.every((p) => p.seg === 'Residential')) {
      matches = matches.concat(commercialMatches);
    }
  }
  return matches.sort((a, b) => recommendedOrder.indexOf(a.id) - recommendedOrder.indexOf(b.id));
}

function updateSummaryPanel(isResults) {
  const cfg = getActiveConfig();
  [1, 2, 3].forEach((idx) => {
    const item = document.getElementById('stepItem' + idx);
    const valEl = document.getElementById('summaryVal' + idx);
    if (!item || !valEl) return;
    if (idx > cfg.totalSteps) {
      item.hidden = true;
      return;
    }
    item.hidden = false;
    const key = cfg.keyFor[idx - 1];
    if (idx === 3) {
      const hasBothAnswers = Boolean(selectorAnswers.building && selectorAnswers.needV2);
      item.classList.toggle('active', Boolean(isResults));
      item.classList.remove('done');
      item.disabled = !hasBothAnswers;
      valEl.textContent = isResults && resultCountBadge
        ? resultCountBadge.textContent
        : cfg.defaultSummaryText[2];
      return;
    }
    const hasAnswer = Boolean(selectorAnswers[key]);
    const isCurrent = !isResults && idx === selectorStep;
    const isDone = isResults ? hasAnswer : idx < selectorStep;
    item.classList.toggle('active', isCurrent);
    item.classList.toggle('done', isDone && hasAnswer);
    item.disabled = !hasAnswer && idx > selectorStep;
    valEl.textContent = selectorLabels[key] || cfg.defaultSummaryText[idx - 1];
  });
}

function updateProgressBar() {
  const questionKeys = ['building', 'needV2'];
  const answeredCount = questionKeys.filter((k) => Boolean(selectorAnswers[k])).length;
  const pct = ((answeredCount / questionKeys.length) * 100) + '%';
  if (progressFill) {
    progressFill.style.width = pct;
  }
  if (railProgressEl) {
    railProgressEl.style.width = pct;
  }
}

function setSelectorStep(n) {
  if (autoAdvanceTimer) {
    clearTimeout(autoAdvanceTimer);
    autoAdvanceTimer = null;
  }
  if (n === 3) {
    showSelectorResults();
    return;
  }
  const cfg = getActiveConfig();
  selectorStep = n;
  resultBox.hidden = true;
  if (progressWrap) progressWrap.hidden = false;
  q1.hidden = n !== 1;
  q2.hidden = true;
  if (q2v2) q2v2.hidden = n !== 2;
  q3.hidden = true;
  updateProgressBar();
  if (stepCountEl) stepCountEl.textContent = 'Step ' + n + ' of ' + cfg.totalSteps;
  if (stepHintEl) stepHintEl.textContent = cfg.stepHints[n - 1];
  updateSummaryPanel(false);
}

document.querySelectorAll('#selector .opt').forEach((btn) => {
  btn.addEventListener('click', () => {
    const cfg = getActiveConfig();
    const key = btn.getAttribute('data-q');
    selectorAnswers[key] = btn.getAttribute('data-v');
    selectorLabels[key] = btn.getAttribute('data-label') || btn.textContent.trim();
    document.querySelectorAll('#selector .opt[data-q="' + key + '"]').forEach((b) => {
      b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
    });
    updateProgressBar();
    updateSummaryPanel(false);

    if (autoAdvanceTimer) clearTimeout(autoAdvanceTimer);
    autoAdvanceTimer = setTimeout(() => {
      if (selectorStep === 1) {
        setSelectorStep(2);
      } else {
        setSelectorStep(3);
      }
    }, 180);
  });
});

document.querySelectorAll('#stepsBar [data-jump-step]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const cfg = getActiveConfig();
    const targetStep = parseInt(btn.getAttribute('data-jump-step'), 10);
    if (!btn.disabled && targetStep >= 1 && targetStep <= cfg.totalSteps) {
      setSelectorStep(targetStep);
    }
  });
});

function setFinderVariation(variation) {
  finderVariation = variation;
  const isV1 = variation === 1;
  const isV3 = variation === 3;
  const isV4 = variation === 4;
  if (finderVar1Btn) finderVar1Btn.setAttribute('aria-pressed', String(isV1));
  if (finderVar2Btn) finderVar2Btn.setAttribute('aria-pressed', String(variation === 2));
  if (finderVar3Btn) finderVar3Btn.setAttribute('aria-pressed', String(isV3));
  if (finderVar4Btn) finderVar4Btn.setAttribute('aria-pressed', String(isV4));
  if (finderStageWrap) {
    finderStageWrap.classList.toggle('is-v1', isV1);
    finderStageWrap.classList.toggle('is-v3', isV3);
    finderStageWrap.classList.toggle('is-v4', isV4);
  }
  if (stepsBar && selectorCard && finderStageWrap) {
    if ((isV1 || isV4) && progressWrap) {
      selectorCard.insertBefore(stepsBar, progressWrap);
    } else {
      finderStageWrap.insertBefore(stepsBar, selectorCard);
    }
  }
  if (stepsBar) stepsBar.classList.remove('is-v2');
  if (stepItem3) stepItem3.hidden = false;
  if (summaryLabel2) summaryLabel2.textContent = 'Comfort goal';
  if (finderLeadText) {
    finderLeadText.textContent = 'Answer two quick questions to get tailored Viessmann system recommendations.';
  }
  selectorAnswers = { building: null, need: null, existing: null, needV2: null };
  selectorLabels = { building: null, need: null, existing: null, needV2: null };
  document.querySelectorAll('#selector .opt').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  setSelectorStep(1);
}

if (finderVar1Btn) finderVar1Btn.addEventListener('click', () => setFinderVariation(1));
if (finderVar2Btn) finderVar2Btn.addEventListener('click', () => setFinderVariation(2));
if (finderVar3Btn) finderVar3Btn.addEventListener('click', () => setFinderVariation(3));
if (finderVar4Btn) finderVar4Btn.addEventListener('click', () => setFinderVariation(4));

function showSelectorResults() {
  const matches = getMatchingSystems();
  const list = document.getElementById('resultList');
  const note = document.getElementById('resultNote');
  list.innerHTML = '';

  if (resultCountBadge) {
    const shownCount = Math.min(matches.length, 3);
    resultCountBadge.textContent = shownCount === 1 ? '1 match' : shownCount + ' matches';
  }

  if (!matches.length) {
    note.textContent = 'No listed system matches this combination yet. A specialist can review your building.';
  } else {
    note.textContent = 'Based on your building profile. A specialist can confirm exact sizing for your site.';
    matches.slice(0, 3).forEach((p) => {
      const reason = selectorAnswers.existing === 'radiators' && p.id === '150'
        ? 'Works with your existing radiators'
        : p.benefit;
      const mediaHtml = p.image
        ? '<img src="' + p.image + '" alt="' + p.name + '">'
        : '<svg class="result-media-icon" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">' +
          '<rect x="3" y="3" width="18" height="18" rx="2"></rect>' +
          '<circle cx="8.5" cy="8.5" r="1.5"></circle>' +
          '<path d="M21 15l-5-5L5 21"></path>' +
          '</svg>' +
          '<span class="result-media-title">Product image</span>' +
          '<span class="result-media-size">600 &times; 380 px</span>';

      const item = document.createElement('div');
      item.className = 'result';
      item.innerHTML =
        '<div class="result-media">' + mediaHtml + '</div>' +
        '<div class="result-body">' +
          '<div class="result-info">' +
            '<div class="result-title-row">' +
              '<span class="result-type-tag">' + p.type + '</span>' +
              '<strong>' + p.name + '</strong>' +
            '</div>' +
            '<div class="result-muted" style="margin-bottom:0">' + reason + '</div>' +
            '<div class="result-spec">' + p.key + '</div>' +
          '</div>' +
          '<div class="result-footer"><a class="text-link" href="#browse">View product &rarr;</a></div>' +
        '</div>';
      list.appendChild(item);
    });
  }

  selectorStep = 3;
  if (progressWrap) progressWrap.hidden = true;
  document.querySelectorAll('#selector .q').forEach((q) => { q.hidden = true; });
  resultBox.hidden = false;
  resultBox.dataset.seg = selectorAnswers.building || 'All';
  updateProgressBar();
  updateSummaryPanel(true);
  if (resultListEl) resultListEl.scrollLeft = 0;
  requestAnimationFrame(updateResultArrows);
}

const browseMatchBtn = document.getElementById('browseMatch');
if (browseMatchBtn) {
  browseMatchBtn.addEventListener('click', () => {
    const segMap = {
      'Residential': 'Residential',
      'Light commercial': 'Light Commercial',
      'Commercial': 'Commercial',
      'Industrial': 'Industrial'
    };
    const targetBuilding = segMap[resultBox.dataset.seg] || 'All buildings';
    const buildingMenu = document.getElementById('browseMenuBuilding');
    if (buildingMenu) {
      const optBtn = Array.from(buildingMenu.querySelectorAll('.browse-option')).find((b) => b.dataset.value === targetBuilding || b.textContent.trim() === targetBuilding);
      if (optBtn) optBtn.click();
    }
    document.getElementById('browse').scrollIntoView();
  });
}

const specialistMailBtn = document.getElementById('specialistMailBtn');
if (specialistMailBtn) {
  specialistMailBtn.addEventListener('click', () => {
    // Replace [UZ email TBC] with the client's address (D-034).
    const UZ_EMAIL_TBC = '[UZ email TBC]';
    const summary = 'Building: ' + (selectorAnswers.building || 'Not specified') +
      ', Needs: ' + (selectorAnswers.need || 'Not specified') +
      ', Current heating: ' + (selectorAnswers.existing || 'Not specified');
    window.location.href = 'mailto:' + UZ_EMAIL_TBC +
      '?subject=' + encodeURIComponent('System finder enquiry') +
      '&body=' + encodeURIComponent(summary);
  });
}

document.getElementById('restartBtn').addEventListener('click', () => {
  selectorAnswers = { building: null, need: null, existing: null, needV2: null };
  selectorLabels = { building: null, need: null, existing: null, needV2: null };
  document.querySelectorAll('#selector .opt').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  setSelectorStep(1);
});

setFinderVariation(3);

// Browse systems (#browse) inline dropdown pills & horizontal card row
(function () {
  const pillType = document.getElementById('pillType');
  const pillBuilding = document.getElementById('pillBuilding');
  const pillTypeValue = document.getElementById('pillTypeValue');
  const pillBuildingValue = document.getElementById('pillBuildingValue');
  const menuType = document.getElementById('browseMenuType');
  const menuBuilding = document.getElementById('browseMenuBuilding');
  const v2SegType = document.getElementById('v2SegType');
  const v2SegBuilding = document.getElementById('v2SegBuilding');
  const v2TypeValue = document.getElementById('v2TypeValue');
  const v2BuildingValue = document.getElementById('v2BuildingValue');
  const v2MenuType = document.getElementById('v2MenuType');
  const v2MenuBuilding = document.getElementById('v2MenuBuilding');
  const var1Btn = document.getElementById('browseVar1Btn');
  const var2Btn = document.getElementById('browseVar2Btn');
  const var3Btn = document.getElementById('browseVar3Btn');
  const headerShell = document.getElementById('browseHeaderShell');
  const v1Wrap = document.getElementById('browseV1Wrap');
  const v2Wrap = document.getElementById('browseV2Wrap');
  const resetBtn = document.getElementById('browseResetBtn');
  const grid = document.getElementById('browseGrid');
  const cards = Array.from(grid.querySelectorAll('.browse-card'));
  const countEl = document.getElementById('browseCount');
  const emptyEl = document.getElementById('browseEmpty');
  const prevBtn = document.getElementById('browsePrev');
  const nextBtn = document.getElementById('browseNext');
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const filterGroups = {
    type: {
      btn: pillType,
      valueEl: pillTypeValue,
      menu: menuType,
      v2Btn: v2SegType,
      v2ValueEl: v2TypeValue,
      v2Menu: v2MenuType,
      options: [
        { value: 'all', text: 'All systems' },
        { value: 'Boilers', text: 'Boilers' },
        { value: 'Heat Pumps', text: 'Heat Pumps' },
        { value: 'Solar Thermal', text: 'Solar Thermal' },
        { value: 'Hot Water Storage', text: 'Hot Water Storage' },
        { value: 'Controls & Accessories', text: 'Controls & Accessories' },
        { value: 'Digital Services', text: 'Digital Services' }
      ]
    },
    building: {
      btn: pillBuilding,
      valueEl: pillBuildingValue,
      menu: menuBuilding,
      v2Btn: v2SegBuilding,
      v2ValueEl: v2BuildingValue,
      v2Menu: v2MenuBuilding,
      options: [
        { value: 'all', text: 'All buildings' },
        { value: 'Residential', text: 'Residential' },
        { value: 'Light Commercial', text: 'Light Commercial' },
        { value: 'Commercial', text: 'Commercial' },
        { value: 'Industrial', text: 'Industrial' }
      ]
    }
  };

  let selectedType = { value: 'all', text: 'All systems' };
  let selectedBuilding = { value: 'all', text: 'All buildings' };
  let currentVisibleCount = cards.length;

  function closeAllMenus() {
    Object.values(filterGroups).forEach((group) => {
      group.menu.hidden = true;
      group.btn.setAttribute('aria-expanded', 'false');
      if (group.v2Menu) group.v2Menu.hidden = true;
      if (group.v2Btn) group.v2Btn.setAttribute('aria-expanded', 'false');
    });
  }

  function updatePillStates() {
    const typeActive = selectedType.value !== 'all';
    const buildingActive = selectedBuilding.value !== 'all';
    pillType.classList.toggle('active', typeActive);
    pillBuilding.classList.toggle('active', buildingActive);
    pillTypeValue.textContent = selectedType.text;
    pillBuildingValue.textContent = selectedBuilding.text;
    if (v2SegType) v2SegType.classList.toggle('active', typeActive);
    if (v2SegBuilding) v2SegBuilding.classList.toggle('active', buildingActive);
    if (v2TypeValue) v2TypeValue.textContent = selectedType.text;
    if (v2BuildingValue) v2BuildingValue.textContent = selectedBuilding.text;
    resetBtn.hidden = !(typeActive || buildingActive);
  }

  function buildMenuInto(menuEl, groupKey) {
    if (!menuEl) return;
    const group = filterGroups[groupKey];
    const current = groupKey === 'type' ? selectedType : selectedBuilding;
    menuEl.innerHTML = '';

    group.options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'browse-option';
      btn.dataset.value = opt.value;
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', String(opt.value === current.value));

      const labelSpan = document.createElement('span');
      labelSpan.textContent = opt.text;

      const checkSpan = document.createElement('span');
      checkSpan.className = 'browse-option-check';
      checkSpan.setAttribute('aria-hidden', 'true');
      checkSpan.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>';

      btn.appendChild(labelSpan);
      btn.appendChild(checkSpan);

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (groupKey === 'type') {
          selectedType = opt;
        } else {
          selectedBuilding = opt;
        }
        renderMenu(groupKey);
        updatePillStates();
        closeAllMenus();
        renderBrowse();
      });

      menuEl.appendChild(btn);
    });
  }

  function renderMenu(groupKey) {
    const group = filterGroups[groupKey];
    buildMenuInto(group.menu, groupKey);
    buildMenuInto(group.v2Menu, groupKey);
  }

  function toggleMenu(groupKey, useV2) {
    const group = filterGroups[groupKey];
    const targetMenu = useV2 ? group.v2Menu : group.menu;
    const targetBtn = useV2 ? group.v2Btn : group.btn;
    if (!targetMenu || !targetBtn) return;
    const willOpen = targetMenu.hidden;
    closeAllMenus();
    if (willOpen) {
      targetMenu.hidden = false;
      targetBtn.setAttribute('aria-expanded', 'true');
    }
  }

  function getCardsPerView() {
    if (window.innerWidth <= 560) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 4;
  }

  function updateArrows() {
    if (currentVisibleCount <= getCardsPerView()) {
      prevBtn.hidden = true;
      nextBtn.hidden = true;
      return;
    }
    prevBtn.hidden = false;
    nextBtn.hidden = false;
    prevBtn.disabled = grid.scrollLeft <= 1;
    nextBtn.disabled = grid.scrollLeft + grid.clientWidth >= grid.scrollWidth - 1;
  }

  window.addEventListener('resize', updateArrows);

  function scrollByCard(direction) {
    const firstVisible = cards.find((c) => !c.classList.contains('hidden'));
    const step = firstVisible ? firstVisible.getBoundingClientRect().width + 16 : 324;
    grid.scrollBy({
      left: direction * step,
      behavior: prefersReducedMotion ? 'auto' : 'smooth'
    });
  }

  function renderBrowse() {
    let visible = 0;
    cards.forEach((card) => {
      const matchType = selectedType.value === 'all' || card.dataset.type === selectedType.value;
      const matchBuilding = selectedBuilding.value === 'all' || card.dataset.building === selectedBuilding.value;
      if (matchType && matchBuilding) {
        card.classList.remove('hidden');
        visible++;
      } else {
        card.classList.add('hidden');
      }
    });
    currentVisibleCount = visible;
    if (countEl) {
      countEl.textContent = visible === 1 ? 'Showing 1 system' : 'Showing ' + visible + ' systems';
    }
    if (visible === 0) {
      emptyEl.textContent = (selectedBuilding.value === 'all' && selectedType.value !== 'all')
        ? 'No systems in this category yet.'
        : 'No systems match these filters.';
      emptyEl.hidden = false;
    } else {
      emptyEl.hidden = true;
    }
    grid.scrollLeft = 0;
    updateArrows();
  }

  pillType.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleMenu('type', false);
  });

  pillBuilding.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleMenu('building', false);
  });

  if (v2SegType) {
    v2SegType.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMenu('type', true);
    });
  }

  if (v2SegBuilding) {
    v2SegBuilding.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMenu('building', true);
    });
  }

  function setBrowseVariation(variation) {
    const isSplit = variation === 2;
    if (var3Btn) var3Btn.setAttribute('aria-pressed', String(!isSplit));
    if (var2Btn) var2Btn.setAttribute('aria-pressed', String(isSplit));
    if (v1Wrap) v1Wrap.hidden = true;
    if (v2Wrap) {
      v2Wrap.hidden = false;
      v2Wrap.classList.toggle('is-split', isSplit);
    }
    if (headerShell) headerShell.classList.add('is-v3');
    closeAllMenus();
  }

  if (var3Btn) var3Btn.addEventListener('click', () => setBrowseVariation(1));
  if (var2Btn) var2Btn.addEventListener('click', () => setBrowseVariation(2));
  setBrowseVariation(1);

  resetBtn.addEventListener('click', () => {
    selectedType = filterGroups.type.options[0];
    selectedBuilding = filterGroups.building.options[0];
    renderMenu('type');
    renderMenu('building');
    updatePillStates();
    closeAllMenus();
    renderBrowse();
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.browse-filter-item')) {
      closeAllMenus();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllMenus();
    }
  });

  prevBtn.addEventListener('click', () => scrollByCard(-1));
  nextBtn.addEventListener('click', () => scrollByCard(1));
  grid.addEventListener('scroll', updateArrows);
  grid.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollByCard(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollByCard(1);
    }
  });

  renderMenu('type');
  renderMenu('building');
  updatePillStates();
  renderBrowse();
})();

// FAQ Accordion (open on hover / keyboard focus)
const faqItems = document.querySelectorAll('.faq-item');
function openFaqItem(targetItem) {
  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    const isTarget = item === targetItem;
    item.classList.toggle('open', isTarget);
    if (trigger) trigger.setAttribute('aria-expanded', String(isTarget));
  });
}

faqItems.forEach((item) => {
  const trigger = item.querySelector('.faq-trigger');
  item.addEventListener('mouseenter', () => openFaqItem(item));
  item.addEventListener('mouseleave', () => openFaqItem(null));
  if (trigger) {
    trigger.addEventListener('focus', () => openFaqItem(item));
  }
});

// Stats count-up (runs once on first view)
(function () {
  const statsGrid = document.querySelector('.stats-grid');
  if (!statsGrid) return;

  const statEls = Array.from(statsGrid.querySelectorAll('.stat-value'));
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  const items = statEls.map((el) => {
    const raw = el.textContent.trim();
    const match = raw.match(/^(\d+)(.*)$/);
    if (!match) return null;
    return { el, target: parseInt(match[1], 10), suffix: match[2], raw };
  }).filter(Boolean);

  if (!items.length) return;

  // PROPOSED (D-022): 1200ms ease-out count-up duration
  const DURATION_MS = 1200;
  let hasRun = false;

  function runCountUp() {
    if (hasRun) return;
    hasRun = true;
    const start = performance.now();

    function step(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / DURATION_MS, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      items.forEach(({ el, target, suffix, raw }) => {
        if (progress < 1) {
          el.textContent = Math.round(target * eased) + suffix;
        } else {
          el.textContent = raw;
        }
      });

      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }

    requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !hasRun) {
          observer.unobserve(statsGrid);
          runCountUp();
        }
      });
    }, { threshold: 0.25 });
    observer.observe(statsGrid);
  } else {
    runCountUp();
  }
})();

// Installation, service, and spare parts (#services)
(function () {
  // Replace [UZ email TBC] with the client's address (D-034).
  const UZ_EMAIL_TBC = '[UZ email TBC]';

  const helperChatBtn = document.getElementById('helperChatBtn');
  const bookServiceBtn = document.getElementById('bookServiceBtn');

  if (helperChatBtn) {
    helperChatBtn.addEventListener('click', () => {
      const chatBubbleEl = document.getElementById('chatBubble');
      const chatbotBtnEl = document.getElementById('chatbotBtn');
      if (chatBubbleEl) chatBubbleEl.hidden = false;
      if (chatbotBtnEl) chatbotBtnEl.setAttribute('aria-expanded', 'true');
    });
  }

  if (bookServiceBtn) {
    bookServiceBtn.addEventListener('click', () => {
      window.location.href = 'mailto:' + UZ_EMAIL_TBC +
        '?subject=' + encodeURIComponent('Service booking request') +
        '&body=' + encodeURIComponent('Please contact me to book a service.');
    });
  }
})();

// Floating Back to Top & Chatbot widget
(function () {
  const backToTopBtn = document.getElementById('backToTopBtn');
  const chatBubble = document.getElementById('chatBubble');
  const chatBubbleClose = document.getElementById('chatBubbleClose');
  const chatbotBtn = document.getElementById('chatbotBtn');
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const heroSection = document.querySelector('.hero');

  if (backToTopBtn) {
    function updateBackToTop() {
      const threshold = heroSection ? heroSection.offsetTop + heroSection.offsetHeight - 80 : 640;
      const pastHero = window.scrollY >= threshold;
      backToTopBtn.hidden = !pastHero;
      backToTopBtn.disabled = !pastHero;
    }
    window.addEventListener('scroll', updateBackToTop, { passive: true });
    updateBackToTop();

    backToTopBtn.addEventListener('click', () => {
      if (backToTopBtn.disabled) return;
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }

  if (chatBubble && chatbotBtn) {
    chatbotBtn.addEventListener('click', () => {
      const willShow = chatBubble.hidden;
      chatBubble.hidden = !willShow;
      chatbotBtn.setAttribute('aria-expanded', String(willShow));
    });

    if (chatBubbleClose) {
      chatBubbleClose.addEventListener('click', () => {
        chatBubble.hidden = true;
        chatbotBtn.setAttribute('aria-expanded', 'false');
      });
    }
  }
})();

// Product view tab switch (Version A / Version B)
(function () {
  const tabA = document.getElementById('tabVersionA');
  const tabB = document.getElementById('tabVersionB');
  const panelA = document.getElementById('versionAPanel');
  const panelB = document.getElementById('versionBPanel');
  if (!tabA || !tabB || !panelA || !panelB) return;

  const tabs = [tabA, tabB];

  function activateTab(tab) {
    const isA = tab === tabA;
    tabA.setAttribute('aria-selected', String(isA));
    tabB.setAttribute('aria-selected', String(!isA));
    tabA.tabIndex = isA ? 0 : -1;
    tabB.tabIndex = !isA ? 0 : -1;
    panelA.hidden = !isA;
    panelB.hidden = isA;
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const nextIdx = e.key === 'ArrowRight' ? (idx + 1) % tabs.length : (idx - 1 + tabs.length) % tabs.length;
        tabs[nextIdx].focus();
        activateTab(tabs[nextIdx]);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateTab(tab);
      }
    });
  });
})();

// Version B Unified Discovery (one source of truth)
(function () {
  const vbCatalog = [
    { id: '150', name: 'Vitocal 150-A', type: 'Heat Pumps', building: 'Residential', desc: 'Built for modernisation, works with existing radiators.', spec: '2.6 to 14.9 kW · COP up to 5.0', href: '#' },
    { id: '250', name: 'Vitocal 250-A', type: 'Heat Pumps', building: 'Light Commercial', desc: 'Efficient heating and hot water for light commercial buildings.', spec: '[Capacity] · [COP]', href: '#' },
    { id: '252', name: 'Vitocal 252-A', type: 'Heat Pumps', building: 'Commercial', desc: 'Flexible, energy-efficient heating for commercial buildings.', spec: '[Capacity] · [COP]', href: '#' },
    { id: '151', name: 'Vitocal 151-A', type: 'Heat Pumps', building: 'Residential', desc: 'Compact air-to-water heat pump with integrated hot water cylinder.', spec: '[Capacity] · [COP]', href: '#' },
    { id: '200W', name: 'Vitodens 200-W', type: 'Boilers', building: 'Residential', desc: '[Benefit to confirm]', spec: '[Output] · [Efficiency]', href: '#' }
  ];
  const recommendedOrder = ['150', '250', '252', '151', '200W'];

  const vbState = {
    step: 1,
    completed: false,
    need: null,
    building: 'all',
    existing: null,
    typeFilter: 'all'
  };

  const q1 = document.getElementById('vbQ1');
  const q2 = document.getElementById('vbQ2');
  const q3 = document.getElementById('vbQ3');
  const backBtn = document.getElementById('vbBackBtn');
  const nextBtn = document.getElementById('vbNextBtn');
  const resetAllBtn = document.getElementById('vbResetAll');
  const countEl = document.getElementById('vbCount');
  const conflictEl = document.getElementById('vbConflict');
  const conflictResetBtn = document.getElementById('vbConflictReset');
  const recBox = document.getElementById('vbRecommended');
  const recTitle = document.getElementById('vbRecTitle');
  const recDesc = document.getElementById('vbRecDesc');
  const recLink = document.getElementById('vbRecLink');
  const recSpecialist = document.getElementById('vbRecSpecialist');
  const startAgainBtn = document.getElementById('vbStartAgain');
  const gridEl = document.getElementById('vbGrid');

  if (!q1 || !gridEl) return;

  function syncButtons() {
    document.querySelectorAll('#vbFinder .vb-opt').forEach((btn) => {
      const q = btn.getAttribute('data-vb-q');
      const v = btn.getAttribute('data-vb-v');
      const active = (q === 'need' && vbState.need === v) ||
        (q === 'building' && vbState.building === v) ||
        (q === 'existing' && vbState.existing === v);
      btn.setAttribute('aria-pressed', String(active));
    });
    document.querySelectorAll('#vbTypeChips .vb-chip').forEach((chip) => {
      chip.setAttribute('aria-pressed', String(chip.getAttribute('data-vb-type') === vbState.typeFilter));
    });
    document.querySelectorAll('#vbBuildingChips .vb-chip').forEach((chip) => {
      chip.setAttribute('aria-pressed', String(chip.getAttribute('data-vb-building') === vbState.building));
    });
  }

  function setStep(n) {
    vbState.step = n;
    q1.hidden = n !== 1;
    q2.hidden = n !== 2;
    q3.hidden = n !== 3;
    [1, 2, 3].forEach((idx) => {
      const item = document.getElementById('vbStepItem' + idx);
      item.classList.toggle('active', idx === n);
      item.classList.toggle('done', idx < n || vbState.completed);
    });
    backBtn.disabled = n === 1;
    nextBtn.textContent = n === 3 ? 'See recommendations' : 'Next';
    const stepReady = (n === 1 && !!vbState.need) ||
      (n === 2 && vbState.building !== 'all') ||
      (n === 3 && !!vbState.existing);
    nextBtn.disabled = !stepReady;
  }

  function getFiltered() {
    const hasCoolingConflict = vbState.need === 'all' && vbState.typeFilter !== 'all' && vbState.typeFilter !== 'Heat Pumps';
    if (hasCoolingConflict) {
      return { list: [], conflict: true };
    }
    const list = vbCatalog.filter((p) => {
      const matchNeed = vbState.need !== 'all' || p.type === 'Heat Pumps';
      const matchType = vbState.typeFilter === 'all' || p.type === vbState.typeFilter;
      const matchBuilding = vbState.building === 'all' || p.building === vbState.building;
      return matchNeed && matchType && matchBuilding;
    });
    list.sort((a, b) => recommendedOrder.indexOf(a.id) - recommendedOrder.indexOf(b.id));
    return { list, conflict: false };
  }

  function renderVersionB() {
    syncButtons();

    const { list, conflict } = getFiltered();
    conflictEl.hidden = !conflict;
    countEl.textContent = list.length === 1 ? 'Showing 1 system' : 'Showing ' + list.length + ' systems';

    const topMatch = vbState.completed && !conflict && list.length ? list[0] : null;
    if (vbState.completed && topMatch) {
      const reason = vbState.existing === 'radiators' && topMatch.id === '150'
        ? 'Works with your existing radiators.'
        : topMatch.desc;
      recTitle.textContent = topMatch.name;
      recDesc.textContent = reason + ' (' + topMatch.type + ' · ' + topMatch.building + ')';
      recLink.href = topMatch.href;
      recBox.hidden = false;
    } else {
      recBox.hidden = true;
    }

    if (!list.length) {
      gridEl.innerHTML = '<div class="browse-empty" style="grid-column: 1 / -1;">No listed system matches this combination yet. A specialist can review your building.</div>';
      return;
    }

    gridEl.innerHTML = list.map((p) => {
      const isTop = topMatch && topMatch.id === p.id;
      return '<article class="vb-card">' +
        '<div class="browse-card-media" aria-hidden="true">' +
          '<svg class="browse-card-media-icon" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">' +
            '<rect x="3" y="3" width="18" height="18" rx="2"></rect>' +
            '<circle cx="8.5" cy="8.5" r="1.5"></circle>' +
            '<path d="M21 15l-5-5L5 21"></path>' +
          '</svg>' +
          '<span class="browse-card-media-title">Product image</span>' +
          '<span class="browse-card-media-size">800 &times; 800 px</span>' +
        '</div>' +
        '<div class="browse-card-body">' +
          (isTop ? '<span class="vb-badge">Recommended</span>' : '') +
          '<div class="browse-card-tag">' + p.type.toUpperCase() + ' &middot; ' + p.building.toUpperCase() + '</div>' +
          '<h3>' + p.name + '</h3>' +
          '<p class="browse-card-desc">' + p.desc + '</p>' +
          '<p class="browse-card-spec">' + p.spec + '</p>' +
          '<a href="' + p.href + '" class="browse-card-link">View product &rarr;</a>' +
        '</div>' +
      '</article>';
    }).join('');
  }

  document.querySelectorAll('#vbFinder .vb-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      const q = btn.getAttribute('data-vb-q');
      const v = btn.getAttribute('data-vb-v');
      vbState[q] = v;
      setStep(vbState.step);
      renderVersionB();
    });
  });

  document.querySelectorAll('#vbTypeChips .vb-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      vbState.typeFilter = chip.getAttribute('data-vb-type');
      renderVersionB();
    });
  });

  document.querySelectorAll('#vbBuildingChips .vb-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      vbState.building = chip.getAttribute('data-vb-building');
      setStep(vbState.step);
      renderVersionB();
    });
  });

  backBtn.addEventListener('click', () => {
    if (vbState.step > 1) setStep(vbState.step - 1);
  });

  nextBtn.addEventListener('click', () => {
    if (vbState.step < 3) {
      setStep(vbState.step + 1);
    } else {
      vbState.completed = true;
      setStep(3);
      renderVersionB();
    }
  });

  resetAllBtn.addEventListener('click', () => {
    vbState.need = null;
    vbState.building = 'all';
    vbState.existing = null;
    vbState.typeFilter = 'all';
    vbState.completed = false;
    setStep(1);
    renderVersionB();
  });

  conflictResetBtn.addEventListener('click', () => {
    vbState.typeFilter = 'all';
    vbState.need = null;
    vbState.completed = false;
    setStep(1);
    renderVersionB();
  });

  startAgainBtn.addEventListener('click', () => {
    vbState.need = null;
    vbState.existing = null;
    vbState.completed = false;
    setStep(1);
    renderVersionB();
  });

  recSpecialist.addEventListener('click', () => {
    const UZ_EMAIL_TBC = '[UZ email TBC]';
    const summary = 'Building: ' + vbState.building + ', Needs: ' + (vbState.need || 'Not specified') + ', Heating: ' + (vbState.existing || 'Not specified');
    window.location.href = 'mailto:' + UZ_EMAIL_TBC +
      '?subject=' + encodeURIComponent('System finder enquiry (Version B)') +
      '&body=' + encodeURIComponent(summary);
  });

  setStep(1);
  renderVersionB();
})();

// Mobile 3-line paragraph clamping with click-to-expand
(function () {
  function syncMobileParaClamps() {
    const isMobile = window.innerWidth <= 560;
    document.querySelectorAll('main p, .site-footer p').forEach((p) => {
      if (!isMobile) {
        p.classList.remove('is-clamped', 'is-expanded');
        return;
      }
      if (p.classList.contains('is-expanded')) {
        p.classList.add('is-clamped');
        return;
      }
      p.classList.toggle('is-clamped', p.scrollHeight > p.clientHeight + 1);
    });
  }

  document.addEventListener('click', (e) => {
    const v2p = e.target.closest('.v2-page p');
    if (v2p && !v2p.closest('button, a')) {
      if (v2p.classList.contains('is-expanded') || v2p.scrollHeight > v2p.clientHeight + 1) {
        v2p.classList.add('is-clamped');
        v2p.classList.toggle('is-expanded');
      }
      return;
    }

    if (window.innerWidth > 560) return;
    const p = e.target.closest('main p, .site-footer p');
    if (!p || p.closest('button, a')) return;
    if (p.classList.contains('is-expanded') || p.scrollHeight > p.clientHeight + 1) {
      p.classList.add('is-clamped');
      p.classList.toggle('is-expanded');
    }
  });

  window.addEventListener('resize', syncMobileParaClamps);
  window.addEventListener('load', syncMobileParaClamps);
  syncMobileParaClamps();
})();

// Bottom-left Home Page Version 1 / Version 2 switcher
(function () {
  const v1Wrap = document.getElementById('pageVersion1');
  const v2Wrap = document.getElementById('pageVersion2');
  const v1Btn = document.getElementById('pageVersion1Btn');
  const v2Btn = document.getElementById('pageVersion2Btn');
  if (!v1Wrap || !v2Wrap || !v1Btn || !v2Btn) return;

  function setPageVersion(version) {
    const isV2 = version === 2;
    v1Wrap.hidden = isV2;
    v2Wrap.hidden = !isV2;
    v1Btn.setAttribute('aria-pressed', String(!isV2));
    v2Btn.setAttribute('aria-pressed', String(isV2));
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (isV2) {
      requestAnimationFrame(initV2RevealAnimations);
    }
  }

  const v2NavHeader = document.getElementById('v2MainNav') || document.querySelector('.v2-main-nav');
  const v2NavToggleBtn = document.getElementById('v2NavToggleBtn');
  if (v2NavHeader && v2NavToggleBtn) {
    v2NavToggleBtn.addEventListener('click', () => {
      const isOpen = v2NavHeader.classList.toggle('is-open');
      v2NavToggleBtn.setAttribute('aria-expanded', String(isOpen));
    });
    v2NavHeader.querySelectorAll('nav a').forEach((link) => {
      link.addEventListener('click', () => {
        v2NavHeader.classList.remove('is-open');
        v2NavToggleBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  v1Btn.addEventListener('click', () => setPageVersion(1));
  v2Btn.addEventListener('click', () => setPageVersion(2));

  function activateV2Tab(tabBtn) {
    const target = tabBtn.getAttribute('data-v2-tab');
    document.querySelectorAll('#pageVersion2 [data-v2-tab]').forEach((b) => {
      b.setAttribute('aria-selected', String(b === tabBtn));
    });
    document.querySelectorAll('#pageVersion2 [data-v2-panel]').forEach((panel) => {
      panel.hidden = panel.getAttribute('data-v2-panel') !== target;
    });
  }

  document.querySelectorAll('#pageVersion2 [data-v2-tab]').forEach((tabBtn) => {
    tabBtn.addEventListener('mouseenter', () => activateV2Tab(tabBtn));
    tabBtn.addEventListener('focus', () => activateV2Tab(tabBtn));
    tabBtn.addEventListener('click', () => activateV2Tab(tabBtn));
  });

  document.querySelectorAll('#pageVersion2 [data-v2-seg]').forEach((pillBtn) => {
    if (pillBtn.tagName !== 'BUTTON') return;
    pillBtn.addEventListener('click', () => {
      const seg = pillBtn.getAttribute('data-v2-seg');
      document.querySelectorAll('#pageVersion2 button[data-v2-seg]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b === pillBtn));
      });
      document.querySelectorAll('#v2ProdGrid .v2-prod-card').forEach((card) => {
        const cardSegs = (card.getAttribute('data-v2-seg') || '').split(' ');
        card.hidden = seg !== 'all' && !cardSegs.includes(seg);
      });
    });
  });

  function openV2FaqItem(item) {
    if (!item) return;
    document.querySelectorAll('#pageVersion2 .v2-faq-item').forEach((other) => {
      const isTarget = other === item;
      other.classList.toggle('is-open', isTarget);
      const btn = other.querySelector('.v2-faq-btn');
      if (btn) btn.setAttribute('aria-expanded', String(isTarget));
    });
  }

  document.querySelectorAll('#pageVersion2 .v2-faq-item').forEach((item) => {
    item.addEventListener('mouseenter', () => openV2FaqItem(item));
    const btn = item.querySelector('.v2-faq-btn');
    if (btn) {
      btn.addEventListener('focus', () => openV2FaqItem(item));
      btn.addEventListener('click', () => openV2FaqItem(item));
    }
  });

  let v2RevealObserver = null;
  function initV2RevealAnimations() {
    const v2Root = document.getElementById('pageVersion2');
    if (!v2Root || v2Root.hidden) return;

    const singleRevealSelectors = [
      '.v2-heating-head',
      '.v2-ranges-head',
      '.v2-ranges-tabs',
      '.v2-stats-head',
      '.v2-cat-head',
      '.v2-partners-head',
      '.v2-dealer-card',
      '.v2-products-top',
      '.v2-prod-filters',
      '.v2-faq-section h2',
      '.v2-cta-banner',
      '.v2-footer-top'
    ];

    const groupRevealConfig = [
      { group: '.v2-heating-grid', item: '.v2-heating-card' },
      { group: '.v2-stats-grid', item: '.v2-stat-item' },
      { group: '.v2-cat-grid', item: '.v2-cat-card' },
      { group: '.v2-partners-grid', item: '.v2-partner-card' },
      { group: '#v2ProdGrid', item: '.v2-prod-card' },
      { group: '.v2-faq-list', item: '.v2-faq-item' }
    ];

    const targets = [];

    singleRevealSelectors.forEach((sel) => {
      v2Root.querySelectorAll(sel).forEach((el) => {
        el.classList.add('v2-reveal');
        el.classList.remove('is-visible');
        targets.push(el);
      });
    });

    groupRevealConfig.forEach(({ group, item }) => {
      v2Root.querySelectorAll(group).forEach((groupEl) => {
        groupEl.classList.add('v2-reveal-group');
        groupEl.classList.remove('is-visible');
        groupEl.querySelectorAll(item).forEach((child) => {
          child.classList.add('v2-reveal-item');
        });
        targets.push(groupEl);
      });
    });

    if (v2RevealObserver) {
      v2RevealObserver.disconnect();
    }

    if (!('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-visible'));
      v2Root.querySelectorAll('.v2-stats-grid').forEach(animateV2StatsCount);
      return;
    }

    v2Root.querySelectorAll('.v2-stats-grid .v2-stat-val').forEach((valEl) => {
      if (!valEl.dataset.v2TargetText) {
        valEl.dataset.v2TargetText = valEl.textContent.trim();
      }
      const match = valEl.dataset.v2TargetText.match(/^(\d+)(.*)$/);
      if (match && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        valEl.textContent = '0' + match[2];
      }
    });

    v2RevealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            if (entry.target.classList.contains('v2-stats-grid')) {
              animateV2StatsCount(entry.target);
            }
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );

    targets.forEach((el) => v2RevealObserver.observe(el));
  }

  function animateV2StatsCount(statsGrid) {
    if (!statsGrid) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const valEls = statsGrid.querySelectorAll('.v2-stat-val');

    valEls.forEach((valEl, idx) => {
      const targetText = (valEl.dataset.v2TargetText || valEl.textContent).trim();
      valEl.dataset.v2TargetText = targetText;
      const match = targetText.match(/^(\d+)(.*)$/);
      if (!match) return;

      const targetNum = parseInt(match[1], 10);
      const suffix = match[2] || '';

      if (reducedMotion) {
        valEl.textContent = targetText;
        return;
      }

      const duration = 1200 + idx * 140;
      const startTime = performance.now();

      function tick(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(eased * targetNum);
        valEl.textContent = String(current) + suffix;
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          valEl.textContent = targetText;
        }
      }

      requestAnimationFrame(tick);
    });
  }

  if (!v2Wrap.hidden) {
    initV2RevealAnimations();
  }

  /* ========================================================================
     LANGUAGE ROUTING (/ , /uz/ , /ru/) & CLIENT-SIDE TRANSLATION (V1 & V2)
     ======================================================================== */
  const I18N_MAP = {
    uz: {
      // Navigation & Utility Bar
      'Switch to Global': 'Global saytga o‘tish',
      'Where to Buy': 'Qayerdan sotib olish',
      'Home': 'Bosh sahifa',
      'Products': 'Mahsulotlar',
      'Solutions': 'Yechimlar',
      'Aftermarket': 'Xizmat va ehtiyot qismlar',
      'About': 'Kompaniya haqida',
      'Support': 'Qo‘llab-quvvatlash',
      'Send enquiry': 'So‘rov yuborish',
      'Find a product...': 'Mahsulot qidirish...',

      // V1 & V2 Heroes
      'Your building deserves the right product. Find it now.': 'Binoyingiz uchun eng to‘g‘ri isitish yechimini hozir toping.',
      'Heat pumps, boilers, solar, controls, and digital services, matched to your building type and backed by AHI Carrier across Uzbekistan.': 'Bino turiga mos issiqlik nasoslari, qozonlar, quyosh tizimlari, boshqaruv va raqamli xizmatlar — O‘zbekiston bo‘ylab AHI Carrier qo‘llab-quvvatlashi bilan.',
      'Find my product': 'Mahsulot tanlash',
      'Talk to an expert': 'Mutaxassis bilan bog‘lanish',
      'Viessmann Heating, Heat Pumps & Boilers in Uzbekistan': 'O‘zbekistonda Viessmann isitish tizimlari, issiqlik nasoslari va qozonlari',
      'German-engineered heating, solar thermal, and hot water storage solutions for homes, commercial buildings, and industry — locally supplied and supported by AHI Carrier.': 'Uylar, tijorat binolari va sanoat uchun nemis muhandisligidagi isitish, quyosh termal va issiq suv saqlash yechimlari — O‘zbekistonda AHI Carrier tomonidan yetkazib beriladi va qo‘llab-quvvatlanadi.',
      'Explore Products': 'Mahsulotlarni ko‘rish',
      'Get a Quote': 'Narx so‘rash',

      // Section Headings & Subtitles
      "Built For Where You're Heating": 'Har qanday obyekt uchun ishonchli isitish',
      'Tailored Ranges For Every Environment': 'Har bir muhit uchun moslashtirilgan tizimlar',
      'Proven Heating Expertise, Backed by Global Scale': 'Global tajribaga tayangan ishonchli isitish yechimlari',
      'Explore by Category': 'Kategoriyalar bo‘yicha ko‘rish',
      'Authorized Viessmann Partner': 'Rasmiy Viessmann hamkori',
      'Find a Local Dealer in Uzbekistan': 'O‘zbekistondagi rasmiy dilerlarni toping',
      'Find a Local Dealer': 'Rasmiy diler topish',
      'Popular Products': 'Ommabop mahsulotlar',
      'View All Products': 'Barcha mahsulotlar',
      'Know More': 'Batafsil',
      'View product →': 'Mahsulotni ko‘rish →',
      'FREQUENTLY ASKED QUESTIONS': 'KO‘P SO‘RALADIGAN SAVOLLAR',
      'Frequently Asked Questions': 'Ko‘p so‘raladigan savollar',
      'Need help finding the right building automation controller solution?': 'Binoyingiz uchun to‘g‘ri avtomatlashtirish yechimini tanlashda yordam kerakmi?',
      'Find a local expert': 'Mahalliy mutaxassis topish',
      'Request Service': 'Xizmat so‘rash',

      // Stats Labels
      'Years in market': 'Bozordagi tajriba',
      'Countries served': 'Xizmat ko‘rsatiladigan davlatlar',
      'Brand partners': 'Brend hamkorlar',
      'Customers supported': 'Mamnun mijozlar',

      // Tabs & Pills
      'All': 'Barchasi',
      'Residential': 'Turar-joy',
      'Light Commercial': 'Kichik tijorat',
      'Commercial': 'Tijorat',
      'Industrial': 'Sanoat',
      'Heating': 'Isitish',
      'Hot Water': 'Issiq suv',
      'Boilers': 'Qozonlar',
      'Heat Pumps': 'Issiqlik nasoslari',

      // FAQs
      'Should I Choose A Boiler Or A Heat Pump?': 'Qozon yoki issiqlik nasosini tanlashim kerakmi?',
      'Heat pumps work best with radiators sized for lower water temperatures or with underfloor heating. Boilers suit buildings with existing gas and standard radiators.': 'Issiqlik nasoslari past haroratli suvga moslashtirilgan radiatorlar yoki iliq pol tizimlari bilan eng yaxshi ishlaydi. Qozonlar esa mavjud gaz tarmog‘i va standart radiatorli binolar uchun mos keladi.',
      'Do You Supply Commercial And Industrial Projects?': 'Tijorat va sanoat loyihalari uchun uskunalar yetkazib berasizmi?',
      'Can I Get Spare Parts And Service?': 'Ehtiyot qismlar va servis xizmatini olsam bo‘ladimi?',
      'Are All Models In Stock?': 'Barcha modellar omborda mavjudmi?',
      'How Do I Get A Quote?': 'Narx taklifini qanday olishim mumkin?',
      'What Does A Heat Pump Cost In Uzbekistan?': 'O‘zbekistonda issiqlik nasosi narxi qancha turadi?',
      'Pricing depends on heating capacity (kW), building insulation, and whether you need a mono-block unit or integrated hot water cylinder. Request a quote with your floor area for an exact Uzbekistan estimate.': 'Narx isitish quvvati (kVt), bino issiqlik izolyatsiyasi va monoblok yoki o‘rnatilgan issiq suv bakli model tanlanishiga bog‘liq. O‘zbekiston bo‘yicha aniq hisob-kitob uchun maydoningizni ko‘rsatib so‘rov yuboring.',

      // Footer
      'Get In Touch': 'Bog‘lanish',
      'Follow Us': 'Bizni kuzating',
      'Headquarters': 'Bosh ofis',
      'Company': 'Kompaniya',
      'Technology Partners': 'Texnologik hamkorlar',
      'Resources': 'Resurslar',
      'Choose your language': 'Tilni tanlang',
      'Choose your language |': 'Tilni tanlang |',
      'Privacy Policy': 'Maxfiylik siyosati',
      'Terms & Conditions': 'Foydalanish shartlari',
      'Terms of use': 'Foydalanish qoidalari',
      'Legal': 'Huquqiy ma’lumot',
      'Site Map': 'Sayt xaritasi'
    },
    ru: {
      // Navigation & Utility Bar
      'Switch to Global': 'Перейти на глобальный сайт',
      'Where to Buy': 'Где купить',
      'Home': 'Главная',
      'Products': 'Продукция',
      'Solutions': 'Решения',
      'Aftermarket': 'Сервис и запчасти',
      'About': 'О компании',
      'Support': 'Поддержка',
      'Send enquiry': 'Отправить запрос',
      'Find a product...': 'Поиск продукции...',

      // V1 & V2 Heroes
      'Your building deserves the right product. Find it now.': 'Вашему зданию нужно правильное оборудование. Найдите его сейчас.',
      'Heat pumps, boilers, solar, controls, and digital services, matched to your building type and backed by AHI Carrier across Uzbekistan.': 'Тепловые насосы, котлы, солнечные системы, автоматика и цифровые сервисы для вашего объекта с поддержкой AHI Carrier по всему Узбекистану.',
      'Find my product': 'Подобрать решение',
      'Talk to an expert': 'Связаться с экспертом',
      'Viessmann Heating, Heat Pumps & Boilers in Uzbekistan': 'Системы отопления, тепловые насосы и котлы Viessmann в Узбекистане',
      'German-engineered heating, solar thermal, and hot water storage solutions for homes, commercial buildings, and industry — locally supplied and supported by AHI Carrier.': 'Немецкие системы отопления, гелиотермии и горячего водоснабжения для домов, коммерческих зданий и промышленности — с локальной поставкой и сервисом AHI Carrier.',
      'Explore Products': 'Смотреть каталог',
      'Get a Quote': 'Запросить расчёт',

      // Section Headings & Subtitles
      "Built For Where You're Heating": 'Решения для любого типа объектов',
      'Tailored Ranges For Every Environment': 'Линейки оборудования для любых задач',
      'Proven Heating Expertise, Backed by Global Scale': 'Проверенная экспертиза в отоплении и глобальный масштаб',
      'Explore by Category': 'Выбор по категориям',
      'Authorized Viessmann Partner': 'Официальный партнёр Viessmann',
      'Find a Local Dealer in Uzbekistan': 'Найдите официального дилера в Узбекистане',
      'Find a Local Dealer': 'Найти дилера',
      'Popular Products': 'Популярные модели',
      'View All Products': 'Вся продукция',
      'Know More': 'Подробнее',
      'View product →': 'Подробнее →',
      'FREQUENTLY ASKED QUESTIONS': 'ЧАСТО ЗАДАВАЕМЫЕ ВОПРОСЫ',
      'Frequently Asked Questions': 'Часто задаваемые вопросы',
      'Need help finding the right building automation controller solution?': 'Нужна помощь в подборе контроллера автоматизации здания?',
      'Find a local expert': 'Найти эксперта',
      'Request Service': 'Заказать сервис',

      // Stats Labels
      'Years in market': 'Лет на рынке',
      'Countries served': 'Стран присутствия',
      'Brand partners': 'Бренд-партнёры',
      'Customers supported': 'Довольных клиентов',

      // Tabs & Pills
      'All': 'Все',
      'Residential': 'Жилые дома',
      'Light Commercial': 'Малый бизнес',
      'Commercial': 'Коммерция',
      'Industrial': 'Промышленность',
      'Heating': 'Отопление',
      'Hot Water': 'Горячая вода',
      'Boilers': 'Котлы',
      'Heat Pumps': 'Тепловые насосы',

      // FAQs
      'Should I Choose A Boiler Or A Heat Pump?': 'Что выбрать: котёл или тепловой насос?',
      'Heat pumps work best with radiators sized for lower water temperatures or with underfloor heating. Boilers suit buildings with existing gas and standard radiators.': 'Тепловые насосы лучше всего работают с низкотемпературными радиаторами или тёплым полом. Котлы подходят для зданий с подключённым газом и стандартными радиаторами.',
      'Do You Supply Commercial And Industrial Projects?': 'Вы поставляете оборудование для коммерческих и промышленных объектов?',
      'Can I Get Spare Parts And Service?': 'Доступны ли оригинальные запчасти и сервис?',
      'Are All Models In Stock?': 'Все ли модели есть в наличии?',
      'How Do I Get A Quote?': 'Как получить коммерческое предложение?',
      'What Does A Heat Pump Cost In Uzbekistan?': 'Сколько стоит тепловой насос в Узбекистане?',
      'Pricing depends on heating capacity (kW), building insulation, and whether you need a mono-block unit or integrated hot water cylinder. Request a quote with your floor area for an exact Uzbekistan estimate.': 'Стоимость зависит от тепловой мощности (кВт), утепления здания и выбора моноблочной модели или системы со встроенным бойлером. Отправьте запрос с площадью объекта для точного расчёта по Узбекистану.',

      // Footer
      'Get In Touch': 'Контакты',
      'Follow Us': 'Мы в соцсетях',
      'Headquarters': 'Главный офис',
      'Company': 'Компания',
      'Technology Partners': 'Технологические партнёры',
      'Resources': 'Материалы',
      'Choose your language': 'Выберите язык',
      'Choose your language |': 'Выберите язык |',
      'Privacy Policy': 'Политика конфиденциальности',
      'Terms & Conditions': 'Условия и положения',
      'Terms of use': 'Правила использования',
      'Legal': 'Правовая информация',
      'Site Map': 'Карта сайта'
    }
  };

  const v1LangSelect = document.getElementById('language-select');
  const v2LangSelect = document.getElementById('v2-language-select');
  const originalTextCache = new WeakMap();
  const originalPlaceholderCache = new WeakMap();

  function detectInitialLanguage() {
    const path = window.location.pathname.toLowerCase();
    if (path === '/uz' || path.startsWith('/uz/')) return 'uz';
    if (path === '/ru' || path.startsWith('/ru/')) return 'ru';
    const params = new URLSearchParams(window.location.search);
    const qLang = params.get('lang');
    if (qLang === 'uz' || qLang === 'ru') return qLang;
    return 'en';
  }

  function updateLanguageUrl(lang) {
    const isFile = window.location.protocol === 'file:';
    if (isFile) {
      const url = new URL(window.location.href);
      if (lang === 'en') {
        url.searchParams.delete('lang');
      } else {
        url.searchParams.set('lang', lang);
      }
      window.history.replaceState({ lang }, '', url.toString());
      return;
    }

    const targetPath = lang === 'en' ? '/' : `/${lang}/`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({ lang }, '', targetPath + window.location.hash);
    }
  }

  function applyPageLanguage(lang, updateUrl) {
    const normalized = (lang === 'uz' || lang === 'ru') ? lang : 'en';
    const dict = I18N_MAP[normalized] || null;
    document.documentElement.lang = normalized;

    if (v1LangSelect && v1LangSelect.value !== normalized) v1LangSelect.value = normalized;
    if (v2LangSelect && v2LangSelect.value !== normalized) v2LangSelect.value = normalized;

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        const tag = parent.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'SELECT' || tag === 'OPTION') {
          return NodeFilter.FILTER_REJECT;
        }
        return node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });

    const textNodes = [];
    let current;
    while ((current = walker.nextNode())) {
      textNodes.push(current);
    }

    textNodes.forEach((node) => {
      if (!originalTextCache.has(node)) {
        originalTextCache.set(node, node.nodeValue);
      }
      const orig = originalTextCache.get(node);
      const cleanOrig = orig.replace(/\s+/g, ' ').trim();

      if (normalized === 'en') {
        node.nodeValue = orig;
      } else if (dict && dict[cleanOrig]) {
        const leading = orig.match(/^\s*/)[0];
        const trailing = orig.match(/\s*$/)[0];
        node.nodeValue = leading + dict[cleanOrig] + trailing;
      }
    });

    document.querySelectorAll('input[placeholder]').forEach((input) => {
      if (!originalPlaceholderCache.has(input)) {
        originalPlaceholderCache.set(input, input.getAttribute('placeholder'));
      }
      const origPh = originalPlaceholderCache.get(input);
      if (normalized === 'en') {
        input.setAttribute('placeholder', origPh);
      } else if (dict && dict[origPh]) {
        input.setAttribute('placeholder', dict[origPh]);
      }
    });

    if (updateUrl) {
      updateLanguageUrl(normalized);
    }
  }

  [v1LangSelect, v2LangSelect].forEach((sel) => {
    if (!sel) return;
    sel.addEventListener('change', (e) => {
      applyPageLanguage(e.target.value, true);
    });
  });

  window.addEventListener('popstate', () => {
    applyPageLanguage(detectInitialLanguage(), false);
  });

  const initialLang = detectInitialLanguage();
  if (initialLang !== 'en') {
    applyPageLanguage(initialLang, false);
  }
})();
