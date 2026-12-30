class LoadingCursor {
	constructor(element) {
		this.element = element;
		this.pending = new Set();
	}

	// Requests overlap. A named activity (media or a debounced filter) replaces
	// its previous invocation, which may never report completion.
	start(activity = Symbol()) {
		this.pending.add(activity);
		this.element.classList.add('gallery-loading');
		return () => this.stop(activity);
	}

	stop(activity) {
		this.pending.delete(activity);
		if (this.pending.size === 0) {
			this.element.classList.remove('gallery-loading');
		}
	}

	trackMedia(popup) {
		popup.addEventListener('beforeshowitem', () => this.start('media'));
		for (const event of ['itemloaddone', 'itemloaderror', 'itemloadabort', 'afterhideitem']) {
			popup.addEventListener(event, () => this.stop('media'));
		}
	}
}

if (typeof module !== 'undefined') {
	module.exports = LoadingCursor;
}
