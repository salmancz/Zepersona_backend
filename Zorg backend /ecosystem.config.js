module.exports = {
	apps: [
		{
			name: 'zorg-server',
			script: 'build/server.js',
			node_args: '-r dotenv/config',
		},
	],
};
