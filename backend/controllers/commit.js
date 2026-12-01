const fs = require("fs").promises;
const path = require("path");
const {v4: uuidv4} = require("uuid");


async function commitRepo(message) {
    const repoPath = path.join(process.cwd(), ".mygit");
    const stagingPath = path.join(repoPath, "staging");
    const commitsPath = path.join(repoPath, "commits");

    try {
        const files = await fs.readdir(stagingPath);
        const commitId = uuidv4();
        const commitPath = path.join(commitsPath, commitId);

        await fs.mkdir(commitPath, { recursive: true });

        

        for (const file of files) {
            const sourcePath = path.join(stagingPath, file);
            const destPath = path.join(commitPath, file);
            await fs.copyFile(sourcePath, destPath);
        }

        await fs.writeFile(path.join(commitPath, "commit.json"), JSON.stringify({  message , date: new Date().toISOString() }));
        await fs.rm(stagingPath, { recursive: true, force: true });
        console.log(`Committed changes with ID: ${commitId}`);
    } catch (error) {
        console.error("Error occurred while committing changes:", error);
    }
}

module.exports = {
    commitRepo
};


