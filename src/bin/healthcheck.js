const {json} = require('node:stream/consumers');
const {readFileSync} = require('node:fs');
const {X509Certificate} = require('node:crypto');
const {rootCertificates} = require('node:tls');

async function checkHealth(config, checkStructure = false, signal = AbortSignal.timeout(4000)) {
	const {ssl} = config;
	const client = ssl.enable ? require('node:https') : require('node:http');
	const options = {hostname: '127.0.0.1', port: config.port, signal};
	if (ssl.enable) {
		// The port serving HTTP only redirects. Match the actual server certificate
		// instead of requiring the public certificate to include 127.0.0.1.
		const pem = readFileSync(ssl.certPath);
		const expected = new X509Certificate(pem);
		options.port = ssl.port;
		options.ca = [...rootCertificates, pem];
		options.checkServerIdentity = (host, cert) => {
			if (!cert.raw.equals(expected.raw)) {
				return new Error('Unexpected gallery certificate');
			}
		};
	}

	async function request(path) {
		const response = await new Promise((resolve, reject) => {
			client.get({...options, path}, resolve).on('error', reject);
		});
		if (response.statusCode !== 200) {
			response.destroy();
			throw new Error(path + ' returned HTTP ' + response.statusCode);
		}
		const {error, result} = await json(response);
		if (error !== false) {
			throw new Error(path + ' reported an API error');
		}
		return result;
	}

	const ping = await request('/api/ping');
	if (!Number.isFinite(ping?.uptime?.milliseconds)) {
		throw new Error('Missing gallery uptime');
	}
	if (checkStructure) {
		// The root path "/" is URL encoded, then base64 encoded. Private galleries
		// may deny anonymous requests, so directory checks are opt-in.
		const structure = await request('/api/structure?path=JTJG&limit=1');
		if (!Array.isArray(structure?.folders) || !Array.isArray(structure?.files)) {
			throw new Error('Invalid directory listing');
		}
	}
}

module.exports = checkHealth;

if (require.main === module) {
	// The config loader can call process.exit() without an explicit code.
	process.exitCode = 1;
	const config = require('../libs/config.js');
	checkHealth(config.http, process.env.PLDR_HEALTHCHECK_STRUCTURE === 'true').then(() => {
		process.exitCode = 0;
	}).catch(error => console.error(error.message));
}
