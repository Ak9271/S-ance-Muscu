const FALLBACK_PROGRAM = `Jour 1 PECS:
    - Développé couché (3 séries LOURD | 8-10 reps)
    - Tirage poulie basse (3 séries LEGER | 10-14 reps)
    - Pec Fly (3 séries LOURD | 10-12 reps)
    - Dips Négatives (4 Séries | 8 reps)

Jour 2 JAMBES:
    - Leg Press (3 séries LOURD | 8-10 reps)
    - Hip Trust (3 séries LOURD | 8-10 reps)
    - Leg Extension (3 séries LOURD | 8-12 reps)
    - Leg Curl (3 séries LEGER | 8-12 reps)
    - Extension Mollets (3 séries LEGER | 10-14 reps)

Jour 3 DOS:
    - Traction avec élastiques/négatives au poid tu corps (4 séries | 8 reps)
    - Tirage vertical (3 séries LOURD | 8-12 reps)
    - Tirage Horizontale pronation (3 séries LOURD | 8-12 reps)
    - Tirage Bucheron (3 séries LEGER | 8-12 reps)


Jour 4 REPOS


Jour 5 EPAULES:
    - Développé Militaire (3 séries LOURD | 8-10 reps)
    - Face Pull à la corde assis (3 séries LEGER | 10-15 reps)
    - Elevation Latérale (3 séries LEGER | 10-15 reps)
    - Rear Delt (3 séries LEGER | 10-15 reps)

Jour 6 BRAS:
    - Curl Marteau (3 séries LOURD | 8-10 reps)
    - Extension Triceps Corde Haut (3 séries LEGER | 10-15 reps)
    - Curl Biceps Barre ez (3 séries LOURD | 8-12 reps)
    - Extension Triceps Corde Basse (3 séries LEGER | 10-15 reps)


JOUR 7 CARDIO`;

const VIDEO_MAP = {
  'développé couché': 'Videos/Pecs/Développé Couché.mp4',
  'tirage poulie basse': 'Videos/Pecs/Tirage Poulie Basse.mp4',
  'pec fly': 'Videos/Pecs/Pec .mp4',
  'dips négatives': 'Videos/Pecs/Dips Négative.mp4',
  'leg press': 'Videos/Jambes/Leg Press.mp4',
  'hip trust': 'Videos/Jambes/Hip Trust.mp4',
  'leg extension': 'Videos/Jambes/Leg Extension.mp4',
  'leg curl': 'Videos/Jambes/Leg Curl.mp4',
  'extension mollets': 'Videos/Jambes/Extenssion Mollets.mp4',
  'traction avec élastiques/négatives au poid tu corps': 'Videos/Dos/Traction Elastique et Negatives.mp4',
  'tirage vertical': 'Videos/Dos/Tirage Vertical.mp4',
  'tirage horizontale pronation': 'Videos/Dos/Tirage Horizontale.mp4',
  'tirage bucheron': 'Videos/Dos/Tirage Bucheron.mp4',
  'développé militaire': 'Videos/Epaules/Developpé Militaire.mp4',
  'face pull à la corde assis': 'Videos/Epaules/Face Pull.mp4',
  'elevation latérale': 'Videos/Epaules/Elevation Laterale.mp4',
  'rear delt': 'Videos/Epaules/Rear Delt.mp4',
  'curl marteau': 'Videos/Bras/Curl Marteau.mp4',
  'extension triceps corde haut': 'Videos/Bras/extension triceps haut.mp4',
  'curl biceps barre ez': 'Videos/Bras/Curl Barre ez.mp4',
  'extension triceps corde basse': 'Videos/Bras/Extension Triceps bas.mp4'
};

const state = {
  days: [],
  activeIndex: 0,
  viewAll: false
};

const dayNavEl = document.getElementById('dayNav');
const contentEl = document.getElementById('content');
const viewAllBtnEl = document.getElementById('viewAllBtn');

function parseExerciseMeta(rawMeta) {
  const parts = rawMeta.split('|').map((part) => part.trim()).filter(Boolean);
  if (parts.length < 2) {
    return {
      sets: null,
      intensity: null,
      reps: null,
      rawMeta: rawMeta.trim()
    };
  }

  let left = parts[0];
  const reps = parts[1];
  let intensity = null;

  if (/\blourd\b/i.test(left)) {
    intensity = 'LOURD';
    left = left.replace(/\blourd\b/i, '').trim();
  } else if (/\bl[eé]ger\b/i.test(left)) {
    intensity = 'LEGER';
    left = left.replace(/\bl[eé]ger\b/i, '').trim();
  }

  const sets = left.replace(/\bséries\b/i, 'séries').replace(/\s{2,}/g, ' ').trim();

  return {
    sets,
    intensity,
    reps,
    rawMeta: null
  };
}

function parseProgram(rawText) {
  const lines = rawText.split(/\r?\n/);
  const days = [];
  let currentDay = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      continue;
    }

    const dayMatch = line.match(/^jour\s+(\d+)\s+(.+?)\s*:?\s*$/i);
    if (dayMatch) {
      currentDay = {
        number: Number(dayMatch[1]),
        title: dayMatch[2].trim().toUpperCase(),
        exercises: []
      };
      days.push(currentDay);
      continue;
    }

    if (!currentDay) {
      continue;
    }

    const exerciseWithMeta = line.match(/^-\s*(.+?)\s*\(([^)]+)\)\s*$/);
    if (exerciseWithMeta) {
      currentDay.exercises.push({
        name: exerciseWithMeta[1].trim(),
        ...parseExerciseMeta(exerciseWithMeta[2])
      });
      continue;
    }

    const plainExercise = line.match(/^-\s*(.+)$/);
    if (plainExercise) {
      currentDay.exercises.push({
        name: plainExercise[1].trim(),
        sets: null,
        intensity: null,
        reps: null,
        rawMeta: null
      });
    }
  }

  return days;
}

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) {
    el.className = className;
  }
  if (text !== undefined && text !== null) {
    el.textContent = text;
  }
  return el;
}

function createSvgIcon(paths, className, filled = false) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', filled ? 'currentColor' : 'none');
  if (!filled) {
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
  }
  svg.setAttribute('aria-hidden', 'true');
  if (className) {
    svg.setAttribute('class', className);
  }
  for (const d of paths) {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d);
    svg.appendChild(path);
  }
  return svg;
}

function createSpecialIcon(type) {
  const pathData =
    type === 'REPOS'
      ? ['M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z']
      : ['M22 12h-4l-3 9L9 3l-3 9H2'];
  const wrapper = createEl('div', 'special-icon');
  wrapper.appendChild(createSvgIcon(pathData));
  return wrapper;
}

function toTitleCase(text) {
  return text.replace(/\S+/g, (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase());
}

function getCandidateVideoSources(dayTitle, exerciseName) {
  const key = exerciseName.trim().toLowerCase();
  if (VIDEO_MAP[key]) {
    return [VIDEO_MAP[key]];
  }
  const folder = toTitleCase(dayTitle.trim());
  const safeName = exerciseName.trim().replace(/[/\\:*?"<>|]/g, ' ').replace(/\s+/g, ' ');
  return [...new Set([`Videos/${folder}/${safeName}.mp4`, `Videos/${folder}/${toTitleCase(safeName)}.mp4`])];
}

function pauseOtherVideos(activeVideo) {
  contentEl.querySelectorAll('video').forEach((video) => {
    if (video !== activeVideo && !video.paused) {
      video.pause();
    }
  });
}

function renderEmptyVideoState(videoBox) {
  const empty = createEl('div', 'video-empty');
  empty.append(
    createSvgIcon(['M16 16v1a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2m5.66 0H14a2 2 0 0 1 2 2v3.34l1 1L23 7v10', 'M1 1l22 22']),
    createEl('span', null, 'Vidéo bientôt disponible')
  );
  videoBox.replaceChildren(empty);
}

function populateVideoBox(videoBox, dayTitle, exerciseName) {
  const sources = getCandidateVideoSources(dayTitle, exerciseName);
  let sourceIndex = 0;

  const status = createEl('div', 'video-status', 'Chargement de la vidéo...');
  const frame = createEl('div', 'video-frame');
  frame.hidden = true;

  const video = createEl('video', 'exercise-video');
  video.controls = true;
  video.playsInline = true;
  video.preload = 'metadata';

  frame.appendChild(video);
  videoBox.replaceChildren(status, frame);

  video.addEventListener('loadedmetadata', () => {
    status.remove();
    frame.hidden = false;
  });

  video.addEventListener('error', () => {
    sourceIndex += 1;
    if (sourceIndex < sources.length) {
      video.src = encodeURI(sources[sourceIndex]);
      video.load();
    } else {
      renderEmptyVideoState(videoBox);
    }
  });

  video.addEventListener('play', () => pauseOtherVideos(video));

  video.src = encodeURI(sources[sourceIndex]);
}

function createExerciseCard(exercise, index, dayTitle) {
  const card = createEl('article', 'exercise-card');

  const toggle = createEl('button', 'exercise-toggle');
  toggle.type = 'button';
  toggle.setAttribute('aria-expanded', 'false');

  const top = createEl('div', 'exercise-card-top');
  const titleGroup = createEl('div', 'exercise-title-group');
  titleGroup.append(
    createEl('span', 'exercise-index', String(index + 1).padStart(2, '0')),
    createEl('h3', 'exercise-name', exercise.name)
  );

  const videoPill = createEl('span', 'video-toggle-pill');
  videoPill.append(
    createSvgIcon(['M8 5v14l11-7z'], 'icon-play', true),
    createEl('span', null, 'Vidéo'),
    createSvgIcon(['M6 9l6 6 6-6'], 'icon-chevron')
  );

  top.append(titleGroup, videoPill);
  toggle.appendChild(top);

  const hasMeta = exercise.sets || exercise.reps || exercise.intensity || exercise.rawMeta;
  if (hasMeta) {
    const meta = createEl('div', 'exercise-meta');

    if (exercise.sets) {
      const setsChip = createEl('span', 'meta-chip');
      setsChip.append(createEl('span', 'meta-chip-dot'), document.createTextNode(exercise.sets));
      meta.appendChild(setsChip);
    }

    if (exercise.reps) {
      meta.appendChild(createEl('span', 'meta-chip', exercise.reps));
    }

    if (exercise.intensity) {
      const badgeClass = exercise.intensity === 'LOURD' ? 'intensity-badge is-heavy' : 'intensity-badge is-light';
      meta.appendChild(createEl('span', badgeClass, exercise.intensity));
    }

    if (exercise.rawMeta) {
      meta.appendChild(createEl('span', 'meta-chip', exercise.rawMeta));
    }

    toggle.appendChild(meta);
  }

  const drawer = createEl('div', 'exercise-drawer');
  drawer.setAttribute('aria-hidden', 'true');
  const drawerInner = createEl('div', 'exercise-drawer-inner');
  const videoBox = createEl('div', 'video-box');
  drawerInner.appendChild(videoBox);
  drawer.appendChild(drawerInner);

  toggle.addEventListener('click', () => {
    const willOpen = !card.classList.contains('is-open');
    card.classList.toggle('is-open', willOpen);
    toggle.setAttribute('aria-expanded', String(willOpen));
    drawer.setAttribute('aria-hidden', String(!willOpen));

    if (willOpen) {
      if (!videoBox.dataset.loaded) {
        videoBox.dataset.loaded = 'true';
        populateVideoBox(videoBox, dayTitle, exercise.name);
      }
    } else {
      const video = videoBox.querySelector('video');
      if (video && !video.paused) {
        video.pause();
      }
    }
  });

  card.append(toggle, drawer);
  return card;
}

function createSpecialCard(day) {
  const card = createEl('div', 'special-card');
  const isRest = day.title === 'REPOS';
  card.appendChild(createSpecialIcon(isRest ? 'REPOS' : 'CARDIO'));
  card.appendChild(createEl('h3', 'special-title', isRest ? 'Jour de repos' : 'Séance Cardio'));
  card.appendChild(
    createEl(
      'p',
      'special-sub',
      isRest ? 'Récupération sans séance de musculation' : 'Entraînement cardio'
    )
  );
  return card;
}

function createDaySection(day) {
  const section = createEl('section', 'day-section');

  const hero = createEl('div', 'day-hero');
  const heroLeft = createEl('div');
  heroLeft.appendChild(createEl('span', 'day-eyebrow', `JOUR ${String(day.number).padStart(2, '0')}`));
  heroLeft.appendChild(createEl('h2', 'day-title', day.title));
  hero.appendChild(heroLeft);

  const countLabel =
    day.exercises.length > 0
      ? `${day.exercises.length} ${day.exercises.length > 1 ? 'exercices' : 'exercice'}`
      : day.title === 'REPOS'
        ? 'Récupération'
        : 'Cardio';
  hero.appendChild(createEl('span', 'day-count', countLabel));
  section.appendChild(hero);

  if (day.exercises.length > 0) {
    const list = createEl('div', 'exercise-list');
    day.exercises.forEach((exercise, idx) => {
      list.appendChild(createExerciseCard(exercise, idx, day.title));
    });
    section.appendChild(list);
  } else {
    section.appendChild(createSpecialCard(day));
  }

  return section;
}

function createPager() {
  const total = state.days.length;
  const prevIndex = (state.activeIndex - 1 + total) % total;
  const nextIndex = (state.activeIndex + 1) % total;
  const prevDay = state.days[prevIndex];
  const nextDay = state.days[nextIndex];

  const pager = createEl('div', 'pager');

  const prevBtn = createEl('button', 'pager-btn is-prev');
  prevBtn.type = 'button';
  prevBtn.append(
    createEl('span', 'pager-dir', '← Précédent'),
    createEl('span', 'pager-label', `J${prevDay.number} ${prevDay.title}`)
  );
  prevBtn.addEventListener('click', () => selectDay(prevIndex, true));

  const nextBtn = createEl('button', 'pager-btn is-next');
  nextBtn.type = 'button';
  nextBtn.append(
    createEl('span', 'pager-dir', 'Suivant →'),
    createEl('span', 'pager-label', `J${nextDay.number} ${nextDay.title}`)
  );
  nextBtn.addEventListener('click', () => selectDay(nextIndex, true));

  pager.append(prevBtn, nextBtn);
  return pager;
}

function renderNav() {
  dayNavEl.replaceChildren();

  state.days.forEach((day, index) => {
    const pill = createEl('button', 'day-pill');
    pill.type = 'button';
    if (day.exercises.length === 0) {
      pill.classList.add('is-rest');
    }
    if (!state.viewAll && index === state.activeIndex) {
      pill.classList.add('is-active');
      pill.setAttribute('aria-current', 'page');
    }

    pill.append(
      createEl('span', 'day-pill-num', `J${day.number}`),
      createEl('span', 'day-pill-title', day.title)
    );

    pill.addEventListener('click', () => selectDay(index, false));
    dayNavEl.appendChild(pill);
  });

  if (!state.viewAll) {
    const activePill = dayNavEl.children[state.activeIndex];
    if (activePill) {
      activePill.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }
}

function renderContent() {
  contentEl.replaceChildren();

  if (state.viewAll) {
    state.days.forEach((day) => {
      contentEl.appendChild(createDaySection(day));
    });
    return;
  }

  const activeDay = state.days[state.activeIndex];
  if (!activeDay) {
    return;
  }

  contentEl.appendChild(createDaySection(activeDay));
  if (state.days.length > 1) {
    contentEl.appendChild(createPager());
  }
}

function render() {
  viewAllBtnEl.setAttribute('aria-pressed', String(state.viewAll));
  viewAllBtnEl.textContent = state.viewAll ? 'Vue jour' : 'Tout voir';
  renderNav();
  renderContent();
}

function selectDay(index, scrollTop) {
  state.activeIndex = index;
  state.viewAll = false;
  render();
  if (scrollTop) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

async function loadProgramText() {
  if (window.location.protocol.startsWith('http')) {
    try {
      const response = await fetch('Séance.txt', { cache: 'no-store' });
      if (response.ok) {
        const text = await response.text();
        if (text.trim()) {
          return text;
        }
      }
    } catch {
      return FALLBACK_PROGRAM;
    }
  }
  return FALLBACK_PROGRAM;
}

async function init() {
  const rawText = await loadProgramText();
  state.days = parseProgram(rawText);

  viewAllBtnEl.addEventListener('click', () => {
    state.viewAll = !state.viewAll;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  render();
}

init();
