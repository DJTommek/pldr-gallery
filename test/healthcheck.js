const assert = require('node:assert/strict');
const http = require('node:http');
const {once} = require('node:events');
const checkHealth = require('../src/bin/healthcheck.js');

describe('Docker health check', function () {
	const ping = JSON.stringify({error: false, result: {uptime: {milliseconds: 0}}});
	let server, config;

	beforeEach(async function () {
		server = http.createServer().listen(0, '127.0.0.1');
		await once(server, 'listening');
		config = {port: server.address().port, ssl: {enable: false}};
	});

	afterEach(function (done) {
		server.close(done);
		server.closeAllConnections();
	});

	it('only checks ping by default, even for private galleries', async function () {
		const requests = [];
		server.on('request', (req, res) => {
			requests.push(req.url);
			res.end(ping);
		});
		await checkHealth(config);
		assert.deepEqual(requests, ['/api/ping']);
	});

	it('optionally requests just one entry from the root directory', async function () {
		const requests = [];
		server.on('request', (req, res) => {
			requests.push(req.url);
			res.end(req.url === '/api/ping' ? ping : JSON.stringify({error: false, result: {files: [], folders: []}}));
		});
		await checkHealth(config, true);
		assert.deepEqual(requests, ['/api/ping', '/api/structure?path=JTJG&limit=1']);
	});

	it('fails when the optional structure check is denied', async function () {
		server.on('request', (req, res) => {
			if (req.url === '/api/ping') {
				return res.end(ping);
			}
			res.writeHead(403).end();
		});
		await assert.rejects(checkHealth(config, true), /403/);
	});

	it('requires a directory listing when checking structure', async function () {
		server.on('request', (req, res) => res.end(ping));
		await assert.rejects(checkHealth(config, true), /directory listing/);
	});

	for (const [status, body, expected] of [
		[301, ping, /301/],
		[503, ping, /503/],
		[200, '<html>', SyntaxError],
		[200, '{"error":true}', /API error/],
		[200, '{"error":false}', /uptime/],
	]) {
		it('rejects HTTP ' + status + ' with body ' + body, async function () {
			server.on('request', (req, res) => res.writeHead(status).end(body));
			await assert.rejects(checkHealth(config), expected);
		});
	}

	it('aborts a stalled response', async function () {
		server.on('request', (req, res) => res.write('{'));
		await assert.rejects(checkHealth(config, false, AbortSignal.timeout(100)));
	});
});
