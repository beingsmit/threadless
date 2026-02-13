// Mobile nav toggle
const hamburger = document.querySelector('.nav-hamburger');
const navLinks = document.querySelector('.nav-links');

if (hamburger) {
  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });
}

// Mobile sidebar toggle (docs page)
const sidebarToggle = document.querySelector('.sidebar-toggle');
const sidebar = document.querySelector('.docs-sidebar');

if (sidebarToggle && sidebar) {
  sidebarToggle.addEventListener('click', () => {
    sidebar.classList.toggle('open');
  });
}

// Copy to clipboard for code blocks
document.querySelectorAll('.code-block .copy-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const code = btn.parentElement.querySelector('code').textContent;
    navigator.clipboard.writeText(code).then(() => {
      btn.textContent = 'Copied!';
      setTimeout(() => {
        btn.textContent = 'Copy';
      }, 2000);
    });
  });
});

// Close mobile nav on link click
document.querySelectorAll('.nav-links a').forEach((link) => {
  link.addEventListener('click', () => {
    if (navLinks) navLinks.classList.remove('open');
  });
});
