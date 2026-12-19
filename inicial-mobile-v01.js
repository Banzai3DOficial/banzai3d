const about = document.querySelector('.home-about');
const phoneLayout = matchMedia('(max-width: 700px)');
const institutionalAnchors = new Set(['#sobre', '#purpose-1', '#purpose-2', '#purpose-3']);

function followInstitutionalLink() {
  if (!phoneLayout.matches || !institutionalAnchors.has(location.hash)) return;
  about.open = true;
  document.getElementById(location.hash.slice(1))?.scrollIntoView();
}

function updateDisclosure() {
  about.open = !phoneLayout.matches || institutionalAnchors.has(location.hash);
  followInstitutionalLink();
}

updateDisclosure();
phoneLayout.addEventListener('change', updateDisclosure);
window.addEventListener('hashchange', followInstitutionalLink);
