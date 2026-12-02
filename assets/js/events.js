(() => {
	const form = document.querySelector('#eventInterest');
	if (form) {
		const name = form.elements.name;
		const status = document.querySelector('#eventStatus');
		form.addEventListener('input', () => {
			name.setCustomValidity('');
			status.textContent = '';
		});
		form.addEventListener('submit', event => {
			event.preventDefault();
			name.setCustomValidity(name.value.trim() ? '' : 'Enter your full name.');
			if (!form.reportValidity()) {
				status.textContent = 'Enter your name and a valid email address.';
				return;
			}
			form.reset();
			status.textContent = 'Your details passed the demo validation. No information was sent or saved.';
		});
	}

	const select = document.querySelector('#enquiry select[name="service"]');
	if (!select) return;
	function preselect(service) {
		const value = service === 'events' ? 'Events & Roundtables' : service;
		const option = Array.from(select.options).find(item => item.value === value);
		if (option) select.value = option.value;
	}

	if (new URLSearchParams(location.search).get('service') === 'events') preselect('events');
	document.addEventListener('click', event => {
		const link = event.target.closest('a[data-service]');
		if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey)
			preselect(link.dataset.service);
	});
})();
