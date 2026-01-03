/* Global UI behaviors: menu toggle, cart badge, add-to-cart toast */
(function () {
	document.addEventListener('DOMContentLoaded', function () {
		// Mobile menu handling
		const menuBtn = document.querySelector('.menu-toggle');
		const mainNav = document.querySelector('.main-nav');

		function setMenuOpen(open) {
			if (!menuBtn || !mainNav) return;
			if (open) {
				mainNav.classList.add('open');
				menuBtn.setAttribute('aria-expanded', 'true');
			} else {
				mainNav.classList.remove('open');
				menuBtn.setAttribute('aria-expanded', 'false');
			}
		}

		if (menuBtn && mainNav) {
			menuBtn.setAttribute('aria-expanded', 'false');
			menuBtn.addEventListener('click', function (e) {
				const nowOpen = mainNav.classList.toggle('open');
				menuBtn.setAttribute('aria-expanded', nowOpen ? 'true' : 'false');
			});

			// Close menu when clicking outside
			document.addEventListener('click', function (ev) {
				if (!mainNav.classList.contains('open')) return;
				if (!mainNav.contains(ev.target) && !menuBtn.contains(ev.target)) {
					setMenuOpen(false);
				}
			});

			// Close with Escape
			document.addEventListener('keydown', function (ev) {
				if (ev.key === 'Escape' && mainNav.classList.contains('open')) {
					setMenuOpen(false);
					menuBtn.focus();
				}
			});
		}

		// Simple cart badge + toast for add-to-cart actions
		const cartBtn = document.querySelector('.cart');
		let cartCount = 0;

		function ensureBadge() {
			if (!cartBtn) return null;
			let badge = cartBtn.parentElement.querySelector('.cart-count');
			if (!badge) {
				badge = document.createElement('span');
				badge.className = 'cart-count';
				badge.setAttribute('aria-hidden', 'true');
				cartBtn.parentElement.appendChild(badge);
			}
			return badge;
		}

		function updateBadge() {
			const badge = ensureBadge();
			if (!badge) return;
			badge.textContent = cartCount;
			badge.style.display = cartCount ? 'inline-block' : 'none';
		}

		function showToast(message) {
			let t = document.querySelector('.site-toast');
			if (!t) {
				t = document.createElement('div');
				t.className = 'site-toast';
				t.setAttribute('role', 'status');
				t.setAttribute('aria-live', 'polite');
				document.body.appendChild(t);
			}
			t.textContent = message;
			// show
			t.classList.add('visible');
			clearTimeout(t._hideTimeout);
			t._hideTimeout = setTimeout(function () {
				t.classList.remove('visible');
			}, 1600);
		}

		// Wire up Add to cart on product cards
		document.querySelectorAll('.product-grid .card .btn.primary').forEach(function (b) {
			b.addEventListener('click', function (ev) {
				ev.preventDefault();
				const card = b.closest('.card');
				const nameEl = card ? card.querySelector('h3') : null;
				const name = nameEl ? nameEl.textContent.trim() : 'Item';
				cartCount += 1;
				updateBadge();
				showToast(name + ' ditambahkan ke keranjang');

				// temporary feedback on button
				b.classList.add('added');
				const prevText = b.textContent;
				b.textContent = 'Added';
				b.setAttribute('aria-pressed','true');
				b.disabled = true;
				setTimeout(function(){
					b.classList.remove('added');
					b.textContent = prevText;
					b.removeAttribute('aria-pressed');
					b.disabled = false;
				}, 900);
			});
		});

		// Close mobile nav when a link with an anchor is clicked
		document.querySelectorAll('.main-nav a[href^="#"]').forEach(function(link){
			link.addEventListener('click', function(){
				if (mainNav && mainNav.classList.contains('open')) {
					setMenuOpen(false);
				}
			});
		});

		// Smooth scroll for in-page anchors (account for fixed header)
		document.querySelectorAll('a[href^="#"]').forEach(function(link){
			link.addEventListener('click', function(e){
				const href = link.getAttribute('href');
				if (!href || href === '#') return;
				const target = document.querySelector(href);
				if (target) {
					e.preventDefault();
					const header = document.querySelector('.site-header');
					const offset = (header && header.offsetHeight) ? header.offsetHeight + 8 : 8;
					const top = window.scrollY + target.getBoundingClientRect().top - offset;
					window.scrollTo({ top: top, behavior: 'smooth' });
				}
			});
		});

		// Reveal on scroll for elements with .reveal
		const revealEls = document.querySelectorAll('.reveal');
		if (revealEls.length && 'IntersectionObserver' in window) {
			const io = new IntersectionObserver(function(entries){
				entries.forEach(function(ent){
					if (ent.isIntersecting) {
						ent.target.classList.add('visible');
						io.unobserve(ent.target);
					}
				});
			},{ rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
			revealEls.forEach(function(el){ io.observe(el); });
		} else {
			// fallback: show all
			revealEls.forEach(function(el){ el.classList.add('visible'); });
		}

		// Expose little helper on window for debugging (optional)
		window.__siteUI = {
			addToCart: function (n) {
				cartCount += n || 1; updateBadge();
			},
		};

		// init
		updateBadge();
	});
})();

