export interface User {
	_id: string;
	name: string;
	role: Role;
	email: string;
	profilePicUrl?: string;
	loginAt?: Date;
	logoutAt?: Date;
}

export interface Role {
	_id: string;
	code: 'CANDIDATE' | 'EXTERNAL_HR' | 'INTERNAL_HR' | 'ADMIN';
}
