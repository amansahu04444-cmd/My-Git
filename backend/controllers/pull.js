
const fs = require('fs').promises;
const path = require('path');
const { s3, S3_BUCKET } = require('../config/aws-config');

async function pullRepo() {
    const repoPath = path.resolve(process.cwd(), '.mygit');
    const commitsPath = path.join(repoPath, 'commits');

    try {
        await fs.mkdir(commitsPath, { recursive: true });

        const params = {
            Bucket: S3_BUCKET,
            Prefix: 'commits/'
        };

        const data = await s3.listObjectsV2(params).promise();
        const objects = data.Contents || [];

        if (objects.length === 0) {
            console.log('No commit files found in S3.');
            return;
        }

        for (const object of objects) {
            const key = object.Key;

            if (!key || key.endsWith('/')) {
                continue;
            }

            // Save files inside .mygit/commits/
            const relativePath = key.substring('commits/'.length);
            const destination = path.resolve(commitsPath, relativePath);

            // Prevent writing outside the commits directory
            if (
                destination !== commitsPath &&
                !destination.startsWith(commitsPath + path.sep)
            ) {
                throw new Error(`Invalid S3 object key: ${key}`);
            }

            await fs.mkdir(path.dirname(destination), {
                recursive: true
            });

            const fileContent = await s3.getObject({
                Bucket: S3_BUCKET,
                Key: key
            }).promise();

            await fs.writeFile(destination, fileContent.Body);

            console.log('Successfully pulled from S3:', key);
        }

        console.log('Pull completed successfully.');

    } catch (err) {
        console.error('Error pulling from S3:', err);
    }
}

module.exports = { pullRepo };
