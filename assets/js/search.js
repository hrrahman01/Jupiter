(() => {
	const input = document.querySelector('#searchInput');
	const clear = document.querySelector('#searchClear');

	function updateClear() {
		clear.hidden = !input.value;
	}

	input.addEventListener('input', updateClear);
	window.addEventListener('pageshow', updateClear);
	clear.addEventListener('click', () => {
		input.value = '';
		updateClear();
		input.focus();
	});
	updateClear();
})();
