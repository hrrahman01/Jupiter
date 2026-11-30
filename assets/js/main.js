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
	const pauseButton = hero.querySelector('.heroPause');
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

		pagination: {
			el: '.swiper-pagination',
			clickable: true,
		},

		navigation: {
			nextEl: '.swiper-button-next',
			prevEl: '.swiper-button-prev',
		},

		on: {
			init: updateActiveSlide,
			slideChange: updateActiveSlide,
		},
	});

	function updateRotationControl() {
		pauseButton.textContent = slider.autoplay.running ? 'Pause' : 'Play';
		pauseButton.setAttribute(
			'aria-label',
			slider.autoplay.running ? 'Pause slide rotation' : 'Play slide rotation'
		);
	}

	if (!reducedMotion) {
		pauseButton.hidden = false;
		updateRotationControl();
		pauseButton.addEventListener('click', () => {
			if (slider.autoplay.running) slider.autoplay.stop();
			else slider.autoplay.start();
			updateRotationControl();
		});
		hero.querySelector('.swiper-wrapper').addEventListener('focusin', () => {
			slider.autoplay.stop();
			updateRotationControl();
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

const topButton = document.querySelector('#backTop');
if (topButton) {
	window.addEventListener(
		'scroll',
		() => {
			topButton.classList.toggle('visible', scrollY > 450);
		},
		{ passive: true }
	);
	topButton.addEventListener('click', () => {
		window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' });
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
