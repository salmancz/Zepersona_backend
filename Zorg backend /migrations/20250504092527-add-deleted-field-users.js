module.exports = {
	async up(db, client) {
		await db.collection('users').updateMany(
			{
				deleted: { $exists: false },
			},
			{
				$set: {
					deleted: false,
				},
			},
		);
	},

	async down(db, client) {
		await db.collection('users').updateMany(
			{},
			{
				$unset: {
					deleted: '',
					deletedAt: '',
				},
			},
		);
	},
};
