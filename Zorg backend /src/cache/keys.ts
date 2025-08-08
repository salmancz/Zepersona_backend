export enum Key {
	CANDIDATES = 'CANDIDATES',
}

export enum DynamicKey {
	USERS = 'USERS',
}

export type DynamicKeyType = `${DynamicKey}_${string}`;

export function getDynamicKey(key: DynamicKey, suffix: string) {
	const dynamic: DynamicKeyType = `${key}_${suffix}`;
	return dynamic;
}
