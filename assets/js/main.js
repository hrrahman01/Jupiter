window.Tawk_API = window.Tawk_API || {};
window.Tawk_API.customStyle = {
	visibility: {
		desktop: { position: 'bl', xOffset: 16, yOffset: 16 },
		mobile: { position: 'bl', xOffset: 16, yOffset: 16 },
	},
};

(function loadTawkChat() {
	window.Tawk_LoadStart = new Date();

	const script = document.createElement('script');
	script.async = true;
	script.src = 'https://embed.tawk.to/6b0d2fe07a11e467e28ed880/1k8lo61lo';
	script.crossOrigin = 'anonymous';
	document.head.append(script);
})();

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

function dismissPageLoader() {
	document.documentElement.classList.remove('page-loading');
}

if (document.readyState === 'complete') dismissPageLoader();
else window.addEventListener('load', dismissPageLoader, { once: true });
window.addEventListener('pageshow', dismissPageLoader);
window.setTimeout(dismissPageLoader, 1800);

if (window.AOS && !reducedMotion) {
	AOS.init({ offset: 25, once: true, easing: 'ease-out-cubic' });
}

document.addEventListener('click', event => {
	const control = event.target.closest(
		'.goldButton, .outlineButton, .heroArrows button, .navbar-toggler, #backTop'
	);
	if (!control || matchMedia('(prefers-reduced-motion: reduce)').matches || !control.animate)
		return;

	const bounds = control.getBoundingClientRect();
	const wave = document.createElement('span');
	wave.className = 'pressWave';
	wave.setAttribute('aria-hidden', 'true');
	wave.style.left = (event.detail ? event.clientX - bounds.left : bounds.width / 2) + 'px';
	wave.style.top = (event.detail ? event.clientY - bounds.top : bounds.height / 2) + 'px';
	control.append(wave);

	const diameter = Math.hypot(bounds.width, bounds.height) * 2;
	wave.animate(
		[
			{ opacity: 0.48, transform: 'translate(-50%, -50%) scale(0)' },
			{ opacity: 0, transform: 'translate(-50%, -50%) scale(' + diameter + ')' },
		],
		{ duration: 480, easing: 'ease-out' }
	).finished.then(() => wave.remove());
});

const hero = document.querySelector('.heroSwiper');
if (hero && window.Swiper) {
	const header = document.querySelector('header');
	if (header) {
		const syncHeroHeight = () => {
			hero.style.setProperty(
				'--hero-header-height',
				header.getBoundingClientRect().height + 'px'
			);
		};
		syncHeroHeight();
		if ('ResizeObserver' in window) new ResizeObserver(syncHeroHeight).observe(header);
		else window.addEventListener('resize', syncHeroHeight);
	}

	let overlayFrame;
	function updateActiveSlide(swiper) {
		swiper.slides.forEach((slide, index) => {
			slide.inert = index !== swiper.activeIndex;
		});

		if (!window.AOS || reducedMotion) return;
		const overlay = swiper.slides[swiper.activeIndex].querySelectorAll(
			'.heroContent > [data-aos]'
		);
		overlay.forEach(element => element.classList.remove('aos-animate'));
		cancelAnimationFrame(overlayFrame);
		overlayFrame = requestAnimationFrame(() => {
			overlayFrame = requestAnimationFrame(() => {
				overlay.forEach(element => element.classList.add('aos-animate'));
			});
		});
	}

	const slider = new Swiper(hero, {
		effect: 'creative',
		direction: 'horizontal',

		creativeEffect: {
			perspective: false,
			limitProgress: 1,

			prev: {
				translate: [0, 0, 0],
				opacity: 1,
				shadow: false,
			},

			next: {
				translate: ['100%', 0, 0],
				opacity: 1,
				shadow: false,
			},
		},

		slidesPerView: 1,
		spaceBetween: 0,
		rewind: true,

		speed: reducedMotion ? 0 : 3500,

		autoplay: reducedMotion
			? false
			: {
					delay: 3000,
					disableOnInteraction: false,
					pauseOnMouseEnter: true,
					waitForTransition: true,
				},

		keyboard: {
			enabled: true,
			pageUpDown: false,
		},

		on: {
			init: updateActiveSlide,
			slideChange: updateActiveSlide,
		},
	});

	if (!reducedMotion) {
		hero.querySelector('.swiper-wrapper').addEventListener('focusin', () => {
			slider.autoplay.stop();
		});
	}
}

const marquee = document.querySelector('.homeMarquee');
if (marquee) {
	const marqueeButton = marquee.querySelector('.marqueeToggle');
	marquee.classList.add('is-ready');
	marqueeButton.hidden = false;
	marqueeButton.addEventListener('click', () => {
		const paused = marquee.classList.toggle('is-paused');
		marqueeButton.textContent = paused ? 'Resume scroll' : 'Pause scroll';
	});
}

const floatingActions = document.createElement('div');
floatingActions.className = 'floatingActions';
floatingActions.insertAdjacentHTML(
	'beforeend',
	`<button class="wa-trigger" type="button" popovertarget="wa-popup" aria-haspopup="dialog">
		<i class="fa-brands fa-whatsapp" aria-hidden="true"></i>
		WhatsApp Call
	</button>
	<div class="wa-popup" id="wa-popup" popover="auto" role="dialog" aria-labelledby="wa-title" aria-describedby="wa-instructions">
		<div class="wa-heading">
			<h2 class="wa-title" id="wa-title">WhatsApp Call</h2>
			<button class="wa-close" type="button" popovertarget="wa-popup" popovertargetaction="hide" aria-label="Close WhatsApp popup">×</button>
		</div>
		<p class="wa-instructions" id="wa-instructions">After WhatsApp opens, tap the call icon at the top of the chat to start your call.</p>
		<a class="wa-open" href="https://wa.me/919814352955?text=Hello%2C%20I%20want%20to%20talk%20on%20a%20WhatsApp%20call." target="_blank" rel="noopener noreferrer" autofocus>Open WhatsApp</a>
	</div>`
);

const whatsappPopup = floatingActions.querySelector('.wa-popup');
document.body.append(floatingActions, whatsappPopup);

const topButton = document.querySelector('#backTop');
if (topButton) {
	floatingActions.append(topButton);
	topButton.addEventListener('click', () => {
		window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' });
	});
}

if (!('showPopover' in HTMLElement.prototype)) {
	floatingActions.querySelector('.wa-trigger').addEventListener('click', () => {
		window.location.href = whatsappPopup.querySelector('.wa-open').href;
	});
}

const faqItems = document.querySelectorAll('.faqList details');
faqItems.forEach(item =>
	item.addEventListener('toggle', () => {
		if (item.open) {
			faqItems.forEach(other => {
				if (other !== item) other.open = false;
			});
		}
	})
);

document.querySelector('#enquiry')?.addEventListener('submit', event => {
	event.preventDefault();
	const data = new FormData(event.target);
	const lines = Array.from(data, ([name, value]) => name + ': ' + value);
	const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
	const url = URL.createObjectURL(blob);
	const link = document.createElement('a');
	link.href = url;
	link.download = 'jupiter-enquiry.txt';
	link.click();
	setTimeout(() => URL.revokeObjectURL(url), 1000);
	document.querySelector('#formStatus').textContent =
		'Enquiry prepared as a text file. No information has been sent.';
});

/* site-search.js — Google-style search bar at the top of every page.
   Live results under the box; Enter opens search.html?q=... ; last row searches Google. */
(function () {
	'use strict';
	var DATA = window.JUPITER_SEARCH_INDEX || [];
	var form = document.querySelector('.topSearchForm');
	if (!form || !DATA.length) return;

	var input = form.querySelector('input');
	var list = form.querySelector('.topSearchList');
	var rows = [],
		active = -1;

	var norm = function (s) {
		return (s || '')
			.toLowerCase()
			.replace(/&/g, ' and ')
			.replace(/[^a-z0-9\s]/g, ' ')
			.replace(/\s+/g, ' ')
			.trim();
	};
	var STOP = ['the', 'a', 'an', 'of', 'and', 'for', 'to', 'in', 'on', 'at', 'is', 'with'];

	function find(q) {
		var toks = norm(q)
			.split(' ')
			.filter(function (w) {
				return w && STOP.indexOf(w) === -1;
			});
		if (!toks.length) return [];
		return DATA.map(function (it) {
			var t = norm(it.t),
				k = norm(it.k),
				d = norm(it.d),
				total = 0;
			for (var i = 0; i < toks.length; i++) {
				var w = toks[i],
					h = 0;
				if (t.indexOf(w) === 0) h += 8;
				else if (t.indexOf(w) > -1) h += 5;
				if (k.indexOf(w) > -1) h += 3;
				if (d.indexOf(w) > -1) h += 1;
				if (!h) return { it: it, s: 0 };
				total += h;
			}
			return { it: it, s: total };
		})
			.filter(function (r) {
				return r.s > 0;
			})
			.sort(function (a, b) {
				return b.s - a.s;
			})
			.slice(0, 5)
			.map(function (r) {
				return r.it;
			});
	}

	function closeList() {
		list.hidden = true;
		list.textContent = '';
		rows = [];
		active = -1;
		form.classList.remove('open');
		input.setAttribute('aria-expanded', 'false');
	}

	function row(href, iconCls, title, sub, external) {
		var li = document.createElement('li');
		li.setAttribute('role', 'option');
		var a = document.createElement('a');
		a.href = href;
		if (external) {
			a.target = '_blank';
			a.rel = 'noopener';
		}
		var i = document.createElement('i');
		i.className = iconCls;
		i.setAttribute('aria-hidden', 'true');
		var box = document.createElement('span');
		var b = document.createElement('strong');
		b.textContent = title;
		box.appendChild(b);
		if (sub) {
			var s = document.createElement('small');
			s.textContent = sub;
			box.appendChild(s);
		}
		a.appendChild(i);
		a.appendChild(box);
		li.appendChild(a);
		list.appendChild(li);
		rows.push(li);
	}

	function paint() {
		var q = input.value.trim();
		if (!q) return closeList();
		list.textContent = '';
		rows = [];
		active = -1;
		find(q).forEach(function (it) {
			row(it.u, 'fa-solid fa-magnifying-glass', it.t, it.type, false);
		});
		row(
			'search.html?q=' + encodeURIComponent(q),
			'fa-solid fa-list',
			'See all results for “' + q + '”',
			'',
			false
		);
		row(
			'https://www.google.com/search?q=' + encodeURIComponent('Jupiter Consultancy ' + q),
			'fa-brands fa-google',
			'Search the web on Google',
			'',
			true
		);
		list.hidden = false;
		form.classList.add('open');
		input.setAttribute('aria-expanded', 'true');
	}

	function setActive(n) {
		rows.forEach(function (li) {
			li.classList.remove('active');
			li.removeAttribute('aria-selected');
		});
		active = n;
		if (n > -1) {
			rows[n].classList.add('active');
			rows[n].setAttribute('aria-selected', 'true');
		}
	}

	input.addEventListener('input', paint);
	input.addEventListener('focus', function () {
		if (input.value.trim()) paint();
	});

	input.addEventListener('keydown', function (e) {
		if (list.hidden) return;
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			setActive((active + 1) % rows.length);
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			setActive((active - 1 + rows.length) % rows.length);
		} else if (e.key === 'Enter' && active > -1) {
			e.preventDefault();
			rows[active].querySelector('a').click();
		} else if (e.key === 'Escape') {
			closeList();
		}
	});

	form.addEventListener('submit', function (e) {
		if (!input.value.trim()) {
			e.preventDefault();
			input.focus();
		}
	});

	document.addEventListener('click', function (e) {
		if (!form.contains(e.target)) closeList();
	});

	/* "/" focuses the search bar */
	document.addEventListener('keydown', function (e) {
		var tag = (document.activeElement && document.activeElement.tagName) || '';
		if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(tag)) {
			e.preventDefault();
			input.focus();
		}
	});
})();
