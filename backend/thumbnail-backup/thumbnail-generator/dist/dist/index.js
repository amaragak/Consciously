"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const aws_sdk_1 = require("aws-sdk");
const sharp_1 = __importDefault(require("sharp"));
const s3 = new aws_sdk_1.S3();
const handler = async (event) => {
    for (const record of event.Records) {
        const bucket = record.s3.bucket.name;
        const key = decodeURIComponent(record.s3.object.key.replace(/\+/g, ' '));
        // Skip if it's already in the thumbnails folder
        if (key.startsWith('thumbnails/'))
            continue;
        const sourceImage = await s3.getObject({ Bucket: bucket, Key: key }).promise();
        const resizedImage = await (0, sharp_1.default)(sourceImage.Body)
            .resize(300)
            .toBuffer();
        const thumbnailKey = key.replace('themes/', 'thumbnails/');
        await s3.putObject({
            Bucket: bucket,
            Key: thumbnailKey,
            Body: resizedImage,
            ContentType: 'image/jpeg',
        }).promise();
        console.log(`✅ Resized and uploaded: ${thumbnailKey}`);
    }
};
exports.handler = handler;
