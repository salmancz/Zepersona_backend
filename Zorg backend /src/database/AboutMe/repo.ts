import AboutMe, { AboutMeModel } from './model';
import { Types } from 'mongoose';

async function findByUserId(userId: Types.ObjectId): Promise<AboutMe | null> {
	return AboutMeModel.findOne({ userId }).lean<AboutMe>().exec();
}

async function create(aboutMeData: Partial<AboutMe>): Promise<AboutMe> {
	const aboutMe = await AboutMeModel.create(aboutMeData);
	return aboutMe.toObject();
}

async function updateByUserId(
	userId: Types.ObjectId,
	updateData: Partial<AboutMe>,
): Promise<AboutMe | null> {
	return AboutMeModel.findOneAndUpdate(
		{ userId },
		{ $set: updateData },
		{ new: true, runValidators: true },
	)
		.lean<AboutMe>()
		.exec();
}

async function upsert(
	userId: Types.ObjectId,
	aboutMeData: Partial<AboutMe>,
): Promise<AboutMe> {
	const result = await AboutMeModel.findOneAndUpdate(
		{ userId },
		{
			$set: {
				...aboutMeData,
				userId,
				generatedAt: new Date(),
			},
		},
		{
			upsert: true,
			new: true,
			runValidators: true,
		},
	)
		.lean<AboutMe>()
		.exec();

	if (!result) {
		throw new Error('Failed to upsert AboutMe document');
	}
	return result;
}

async function deleteByUserId(userId: Types.ObjectId): Promise<boolean> {
	const result = await AboutMeModel.deleteOne({ userId }).exec();
	return result.deletedCount > 0;
}

export default {
	findByUserId,
	create,
	updateByUserId,
	upsert,
	deleteByUserId,
};
