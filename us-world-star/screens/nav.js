export function renderNavBar(active) {
  const items = [
    { id: 'home',     icon: '🏡', label: 'Home',    nav: 'home' },
    { id: 'garden',   icon: '🌱', label: 'Garden',  nav: 'garden' },
    { id: 'games',    icon: '🎲', label: 'Games',   nav: 'games' },
    { id: 'creature', icon: '🐾', label: 'Luna',    nav: 'creature' },
    { id: 'profile',  icon: '💕', label: 'Us',      nav: 'profile' },
  ];

  return `
  <div class="nav-bar">
    ${items.map(item => `
      <div class="nav-item ${active === item.id ? 'active' : ''}" onclick="window.navigate('${item.nav}')">
        <span>${item.icon}</span>
        ${item.label}
      </div>
    `).join('')}
  </div>`;
}
