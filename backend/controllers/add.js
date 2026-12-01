const fs = require("fs").promises;
const path = require("path");

async function addRepo(filePath)    {
   const repoPath = path.join(process.cwd(), ".mygit");
   const stagingPath = path.join(repoPath, "staging");

    try{
        await fs.mkdir(stagingPath, { recursive: true });
       const fileName = path.basename(filePath);
       await fs.copyFile(filePath, path.join(stagingPath, fileName));
       console.log(`Added ${fileName} to staging area`);
    } catch (err) {
        console.error("Error adding repository:", err);
    }
}


module.exports = {
    addRepo
};