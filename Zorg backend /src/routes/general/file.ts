import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { SuccessResponse } from '../../core/ApiResponse';
import { ProtectedRequest } from 'app-request';
import { BadRequestError } from '../../core/ApiError';
import validator, { ValidationSource } from '../../helpers/validator';
import schema from './schema';
import asyncHandler from '../../helpers/asyncHandler';
import authentication from '../../auth/authentication';
import { Types } from 'mongoose';
import { s3 } from '../../config/aws';
import { aws as awsConfig } from '../../config/index';

const router = express.Router();

/*-------------------------------------------------------------------------*/
/*-------------------------------------------------------------------------*/

router.get(
	'/preSignedUrl',
	authentication,
	validator(schema.preSignedUrl, ValidationSource.QUERY),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const { type, extension, mimeType } = req.query; // PRESENTATION

		let bucketName = null;
		let fileStr = null;

		const randomString = uuidv4().replace(/-/g, '');

		switch (type) {
			case 'PORTFOLIO':
				bucketName = awsConfig.s3PortfolioBucket;
				fileStr = `${randomString}.${extension}`;
				break;
			case 'ASSET':
				bucketName = awsConfig.s3AssetsBucket;
				fileStr = `${randomString}.${extension}`;
				break;
			default:
				break;
		}

		if (!bucketName) throw new BadRequestError('Something went wrong');

		const params = {
			Bucket: bucketName as string,
			Key: fileStr as string,
			Expires: 360,
			ContentType: mimeType as string,
		};

		const presignedUrl = await s3.getSignedUrlPromise('putObject', params);

		return new SuccessResponse('success', { presignedUrl }).send(res);
	}),
);

router.delete(
	'/delete',
	authentication,
	validator(schema.deleteFile, ValidationSource.QUERY),
	asyncHandler(async (req: ProtectedRequest, res) => {
		const { objectKey } = req.query;

		const bucketName = awsConfig.s3AssetsBucket;
		const regex = /\/([^/]+)$/;
		const match = (objectKey as string).match(regex);

		const fileName = match ? match[1] : '';

		const params = {
			Bucket: bucketName as string,
			Key: fileName as string,
		};

		await s3.deleteObject(params).promise();

		return new SuccessResponse('File deleted', {}).send(res);
	}),
);

export default router;
