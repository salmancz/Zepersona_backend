module.exports = {
	async up(db, client) {
		// Create collections
		await db.createCollection('api_keys');
		await db.createCollection('roles');

		// Insert data into 'api_keys' collection
		await db.collection('api_keys').insertOne({
			key: 'GCMUDiuY5a7WvyUNt9n3QztToSHzK7Uj',
			permissions: ['GENERAL'],
			comments: ['To be used by the xyz vendor'],
			version: 1,
			status: true,
			createdAt: new Date(),
			updatedAt: new Date(),
		});

		// Insert data into 'roles' collection
		await db.collection('roles').insertMany([
			{
				code: 'ADMIN',
				status: true,
				createdAt: new Date(),
				updatedAt: new Date(),
			},
			{
				code: 'INTERNAL_HR',
				status: true,
				createdAt: new Date(),
				updatedAt: new Date(),
			},
			{
				code: 'EXTERNAL_HR',
				status: true,
				createdAt: new Date(),
				updatedAt: new Date(),
			},
			{
				code: 'CANDIDATE',
				status: true,
				createdAt: new Date(),
				updatedAt: new Date(),
			},
		]);

		const adminRole = await db.collection('roles').findOne({ code: 'ADMIN' });

		await db.collection('users').insertOne({
			name: 'Admin',
			email: 'admin@gmail.com',
			password: '$2a$10$psWmSrmtyZYvtIt/FuJL1OLqsK3iR1fZz5.wUYFuSNkkt.EOX9mLa', // hash of password: changeit
			role: adminRole._id,
			status: true,
			createdAt: new Date(),
			updatedAt: new Date(),
		});
	},

	async down(db, client) {
		// Drop the collections if you need to rollback this migration
		await db.collection('api_keys').drop();
		await db.collection('roles').drop();
		await db.collection('users').drop();
	},
};
