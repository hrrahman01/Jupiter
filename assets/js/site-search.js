(() => {
	const form = document.querySelector('.topSearchForm, #searchForm');
	const input = form.elements.q;

	form.addEventListener('submit', event => {
		input.value = input.value.trim();
		if (!input.value) {
			event.preventDefault();
			input.focus();
		}
	});

	document.addEventListener('keydown', event => {
		if (event.key !== '/' || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
		if (event.target.isContentEditable || event.target.closest?.('input, textarea, select')) return;
		event.preventDefault();
		input.focus();
	});
})();
