// 5 Swappable Toca-Style Characters
// Loads assets/characters/char1.png .. char5.png with automatic SVG fallback!

const CHARACTERS = [
  {
    id: 'char1',
    name: 'Maya',
    trait: 'Creative Artist',
    imgPath: 'assets/characters/char1.png',
    skin: '#f9c79b',
    hair: '#4a2c2a',
    hairStyle: 'buns',
    shirt: '#ff6b6b',
    accent: '#ffd166'
  },
  {
    id: 'char2',
    name: 'Leo',
    trait: 'Curious Chef',
    imgPath: 'assets/characters/char2.png',
    skin: '#e0a97d',
    hair: '#2b2d42',
    hairStyle: 'spiky',
    shirt: '#3a86ff',
    accent: '#06d6a0'
  },
  {
    id: 'char3',
    name: 'Zoe',
    trait: 'Animal Lover',
    imgPath: 'assets/characters/char3.png',
    skin: '#ffe0bd',
    hair: '#f4a261',
    hairStyle: 'bob',
    shirt: '#9b5de5',
    accent: '#ff99c8'
  },
  {
    id: 'char4',
    name: 'Max',
    trait: 'Music & Sports',
    imgPath: 'assets/characters/char4.png',
    skin: '#8d5524',
    hair: '#1d1e2c',
    hairStyle: 'curly',
    shirt: '#06d6a0',
    accent: '#ffd166'
  },
  {
    id: 'char5',
    name: 'Lily',
    trait: 'Star Explorer',
    imgPath: 'assets/characters/char5.png',
    skin: '#f5cba7',
    hair: '#e76f51',
    hairStyle: 'ponytail',
    shirt: '#ff9f1c',
    accent: '#72efdd'
  }
];

function buildCharacterSVG(char) {
  let hairBack = '';
  let hairFront = '';

  if (char.hairStyle === 'buns') {
    hairBack = `
      <circle cx="34" cy="34" r="16" fill="${char.hair}" stroke="#2b2d42" stroke-width="4"/>
      <circle cx="106" cy="34" r="16" fill="${char.hair}" stroke="#2b2d42" stroke-width="4"/>
    `;
    hairFront = `<path d="M 32 62 C 32 25, 108 25, 108 62 C 95 46, 45 46, 32 62 Z" fill="${char.hair}" stroke="#2b2d42" stroke-width="4"/>`;
  } else if (char.hairStyle === 'spiky') {
    hairFront = `<path d="M 32 60 L 38 26 L 54 40 L 70 20 L 86 40 L 102 26 L 108 60 C 92 48, 48 48, 32 60 Z" fill="${char.hair}" stroke="#2b2d42" stroke-width="4" stroke-linejoin="round"/>`;
  } else if (char.hairStyle === 'bob') {
    hairBack = `<rect x="26" y="34" width="88" height="68" rx="34" fill="${char.hair}" stroke="#2b2d42" stroke-width="4"/>`;
    hairFront = `<path d="M 32 64 C 34 32, 106 32, 108 64 C 90 52, 50 52, 32 64 Z" fill="${char.hair}" stroke="#2b2d42" stroke-width="4"/>`;
  } else if (char.hairStyle === 'curly') {
    hairFront = `
      <circle cx="42" cy="36" r="14" fill="${char.hair}" stroke="#2b2d42" stroke-width="3.5"/>
      <circle cx="70" cy="30" r="16" fill="${char.hair}" stroke="#2b2d42" stroke-width="3.5"/>
      <circle cx="98" cy="36" r="14" fill="${char.hair}" stroke="#2b2d42" stroke-width="3.5"/>
    `;
  } else {
    hairBack = `<circle cx="108" cy="48" r="18" fill="${char.hair}" stroke="#2b2d42" stroke-width="4"/>`;
    hairFront = `<path d="M 32 62 C 35 28, 105 28, 108 62 C 88 46, 52 46, 32 62 Z" fill="${char.hair}" stroke="#2b2d42" stroke-width="4"/>`;
  }

  return `
    <svg viewBox="0 0 140 175" xmlns="http://www.w3.org/2000/svg">
      ${hairBack}
      <rect x="52" y="138" width="12" height="24" rx="6" fill="#2b2d42"/>
      <rect x="76" y="138" width="12" height="24" rx="6" fill="#2b2d42"/>
      <ellipse cx="56" cy="163" rx="11" ry="6" fill="${char.accent}" stroke="#2b2d42" stroke-width="3.5"/>
      <ellipse cx="84" cy="163" rx="11" ry="6" fill="${char.accent}" stroke="#2b2d42" stroke-width="3.5"/>
      <rect x="42" y="96" width="56" height="48" rx="22" fill="${char.shirt}" stroke="#2b2d42" stroke-width="4"/>
      <circle cx="70" cy="118" r="8" fill="${char.accent}" stroke="#2b2d42" stroke-width="2.5"/>
      <path d="M 42 106 Q 24 118 32 132" fill="none" stroke="${char.skin}" stroke-width="11" stroke-linecap="round"/>
      <path d="M 42 106 Q 24 118 32 132" fill="none" stroke="#2b2d42" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M 98 106 Q 116 118 108 132" fill="none" stroke="${char.skin}" stroke-width="11" stroke-linecap="round"/>
      <path d="M 98 106 Q 116 118 108 132" fill="none" stroke="#2b2d42" stroke-width="3.5" stroke-linecap="round"/>
      <rect x="30" y="30" width="80" height="72" rx="36" fill="${char.skin}" stroke="#2b2d42" stroke-width="4"/>
      ${hairFront}
      <circle cx="54" cy="68" r="5" fill="#2b2d42"/>
      <circle cx="52.5" cy="66.5" r="1.6" fill="#ffffff"/>
      <circle cx="86" cy="68" r="5" fill="#2b2d42"/>
      <circle cx="84.5" cy="66.5" r="1.6" fill="#ffffff"/>
      <ellipse cx="44" cy="77" rx="6.5" ry="4" fill="#ff8fa3" opacity="0.75"/>
      <ellipse cx="96" cy="77" rx="6.5" ry="4" fill="#ff8fa3" opacity="0.75"/>
      <path d="M 62 79 Q 70 87 78 79" fill="none" stroke="#2b2d42" stroke-width="3.5" stroke-linecap="round"/>
    </svg>
  `;
}

function renderCharacterVisual(containerEl, charId) {
  const char = CHARACTERS.find(c => c.id === charId) || CHARACTERS[0];
  containerEl.innerHTML = '';

  const img = document.createElement('img');
  img.src = char.imgPath;
  img.alt = char.name;
  img.draggable = false;

  img.onerror = () => {
    containerEl.innerHTML = buildCharacterSVG(char);
  };

  containerEl.appendChild(img);
}