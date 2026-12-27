const assert = require('assert');
require('../src/webserver/private/js/functions.js');
require('../src/webserver/private/js/class/Icon.js');
require('../src/webserver/private/js/class/FileExtensionMapper.js');
require('../src/webserver/private/js/class/Coordinates.js');
require('../src/webserver/private/js/class/Item.js');
const Structure = require('../src/webserver/private/js/class/Structure.js');
const UrlManager = require('../src/webserver/private/js/class/UrlManager.js');

describe('Structure.setCurrent()', function () {
	it('opens the demo folder with literal percent signs from a URL', function () {
		const url = new UrlManager('?path=/special-characters/%25/percent%25percent/');
		const structure = new Structure();
		structure.setCurrent(url.path);
		assert.strictEqual(structure.getCurrentFolder().path, '/special-characters/%/percent%percent/');
	});

	it('keeps a literal %20 in a file name distinct from a space', function () {
		const structure = new Structure();
		const file = new FileItem(1, {path: '/photos/a%20b.jpg'});
		structure.items = [new FileItem(0, {path: '/photos/a b.jpg'}), file];
		structure.setCurrent(file.path);
		assert.strictEqual(structure.getCurrentFile(), file);
	});

	it('returns to the root and resets the selection when the URL has no path', function () {
		const structure = new Structure();
		structure.selectedIndex = 5;
		structure.setCurrent(new UrlManager().path);
		assert.strictEqual(structure.getCurrentFolder().path, '/');
		assert.strictEqual(structure.selectedIndex, 0);
	});
});
