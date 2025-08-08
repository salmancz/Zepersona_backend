import Keystore, { KeystoreModel } from './model';
import { Types } from 'mongoose';
import User from '../User/model';

async function findforKey(client: User, key: string): Promise<Keystore | null> {
	return KeystoreModel.findOne({
		client: client,
		primaryKey: key,
		status: true,
	})
		.lean<Keystore>()
		.exec();
}

async function remove(id: Types.ObjectId): Promise<Keystore | null> {
	return KeystoreModel.findByIdAndRemove(id).lean<Keystore>().exec();
}

async function removeAllForClient(client: User) {
	return KeystoreModel.deleteMany({ client: client }).exec();
}

async function removeAllForAllClient(clients: Types.ObjectId[]) {
	return KeystoreModel.deleteMany({
		client: {
			$in: clients,
		},
	}).exec();
}

async function find(
	client: User,
	primaryKey: string,
	secondaryKey: string,
): Promise<Keystore | null> {
	return KeystoreModel.findOne({
		client: client,
		primaryKey: primaryKey,
		secondaryKey: secondaryKey,
	})
		.lean<Keystore>()
		.exec();
}

async function create(
	client: User,
	primaryKey: string,
	secondaryKey: string,
): Promise<Keystore> {
	const keystore = await KeystoreModel.create({
		client: client,
		primaryKey: primaryKey,
		secondaryKey: secondaryKey,
	});
	return keystore.toObject();
}

export default {
	findforKey,
	remove,
	removeAllForClient,
	removeAllForAllClient,
	find,
	create,
};
