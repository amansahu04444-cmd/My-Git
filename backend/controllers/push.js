
const fs = require("fs").promises;
const path = require("path");
const { s3, S3_BUCKET } = require("../config/aws-config");

async function pushRepo() {
    const repoPath = path.resolve(process.cwd(), ".mygit");
    const commitsPath = path.join(repoPath, "commits");

    try {
        const commitDirs = await fs.readdir(commitsPath, {
            withFileTypes: true
        });

        for (const commitDir of commitDirs) {
            // Only process commit directories
            if (!commitDir.isDirectory()) continue;

            const commitId = commitDir.name;
            const commitPath = path.join(commitsPath, commitId);

            const files = await fs.readdir(commitPath, {
                withFileTypes: true
            });

            for (const file of files) {
                if (!file.isFile()) continue;

                const filePath = path.join(commitPath, file.name);
                const fileContent = await fs.readFile(filePath);

                const params = {
                    Bucket: S3_BUCKET,
                    Key: `commits/${commitId}/${file.name}`,
                    Body: fileContent
                };

                await s3.putObject(params).promise();

                console.log("Uploaded:", params.Key);
            }
        }

        console.log("Successfully pushed to S3");
    } catch (err) {
        console.error("Error pushing to S3:", err);
    }
}

module.exports = { pushRepo };
