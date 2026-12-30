const assert = require('assert');
const LoadingCursor = require('../src/webserver/private/js/class/LoadingCursor.js');

describe('Loading cursor', function () {
	let classes;
	let cursor;

	beforeEach(function () {
		classes = new Set();
		cursor = new LoadingCursor({classList: {
			add: name => classes.add(name),
			remove: name => classes.delete(name),
		}});
	});

	it('waits for overlapping requests even if one finishes twice', function () {
		const finishFolder = cursor.start();
		const finishSearch = cursor.start();
		assert.ok(classes.has('gallery-loading'));
		finishSearch();
		finishSearch();
		assert.ok(classes.has('gallery-loading'));
		finishFolder();
		assert.ok(!classes.has('gallery-loading'));
	});

	it('replaces a pending filter when another key is pressed', function () {
		cursor.start('filter');
		const finish = cursor.start('filter');
		finish();
		assert.ok(!classes.has('gallery-loading'));
	});

	for (const event of ['itemloaddone', 'itemloaderror', 'itemloadabort', 'afterhideitem']) {
		it('ends media loading on ' + event + ' without cancelling a request', function () {
			const popup = new EventTarget();
			cursor.trackMedia(popup);
			popup.dispatchEvent(new Event('beforeshowitem'));
			popup.dispatchEvent(new Event('beforeshowitem'));
			assert.ok(classes.has('gallery-loading'));
			const finish = cursor.start();
			popup.dispatchEvent(new Event(event));
			assert.ok(classes.has('gallery-loading'));
			finish();
			assert.ok(!classes.has('gallery-loading'));
		});
	}
});
