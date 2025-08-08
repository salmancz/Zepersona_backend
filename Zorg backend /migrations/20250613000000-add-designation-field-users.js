module.exports = {
	async up(db, client) {
		// Add designation field to all existing users
		await db.collection('users').updateMany(
			{
				designation: { $exists: false },
			},
			{
				$set: {
					designation: null,
				},
			},
		);
	},

	async down(db, client) {
		// Remove designation field from all users
		await db.collection('users').updateMany(
			{},
			{
				$unset: {
					designation: '',
				},
			},
		);
	},
};
