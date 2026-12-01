 const fs = require("fs").promises;
 const path = require("path");


async function initrepo() {
   const repoPath = path.join(process.cwd(), ".mygit");
   const commitsPath = path.join(repoPath, "commits");

   try{
    await fs.mkdir(repoPath, { recursive: true });
    await fs.mkdir(commitsPath, { recursive: true });
    await fs.writeFile(path.join(repoPath, "config.json"), JSON.stringify({bucket: process.env.BUCKET_NAME }));
    console.log("Initialized repository in");

   }catch (err) {
    console.error("Error initializing repository:", err);
   }

  }

  module.exports = {
    initrepo
  };