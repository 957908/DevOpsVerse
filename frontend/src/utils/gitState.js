export class GitState {
  constructor() {
    this.initialized = false;
    this.commits = []; // array of commits: { id, message, parentId, branch, author }
    this.branches = ["main"];
    this.currentBranch = "main";
    this.staged = [];
    this.untracked = ["index.html", "style.css", "app.js"];
    this.headCommit = null;
  }

  generateHash() {
    return Math.random().toString(16).substring(2, 8);
  }

  execute(commandLine) {
    const tokens = commandLine.trim().split(/\s+/);
    if (tokens[0] !== "git") {
      return "git: command not found. Did you forget 'git'?";
    }
    
    if (tokens.length === 1) {
      return "usage: git [--version] [--help] <command> [<args>]";
    }

    const cmd = tokens[1];
    const args = tokens.slice(2);

    if (cmd === "init") {
      if (this.initialized) {
        return "Reinitialized existing Git repository in /home/ubuntu/projects/devopsverse/.git/";
      }
      this.initialized = true;
      return "Initialized empty Git repository in /home/ubuntu/projects/devopsverse/.git/";
    }

    if (!this.initialized) {
      return "fatal: not a git repository (or any of the parent directories): .git";
    }

    switch (cmd) {
      case "status": {
        let output = `On branch ${this.currentBranch}\n`;
        if (this.staged.length === 0 && this.untracked.length === 0) {
          return output + "nothing to commit, working tree clean";
        }
        if (this.staged.length > 0) {
          output += "Changes to be committed:\n  (use \"git restore --staged <file>...\" to unstage)\n";
          this.staged.forEach(f => {
            output += `\tnew file:   \x1b[32m${f}\x1b[0m\n`;
          });
        }
        if (this.untracked.length > 0) {
          output += "\nUntracked files:\n  (use \"git add <file>...\" to include in what will be committed)\n";
          this.untracked.forEach(f => {
            output += `\t\x1b[31m${f}\x1b[0m\n`;
          });
        }
        return output;
      }

      case "add": {
        if (args.length === 0) {
          return "nothing specified, nothing added.";
        }
        const file = args[0];
        if (file === ".") {
          this.staged = [...this.staged, ...this.untracked];
          this.untracked = [];
          return "";
        }
        const index = this.untracked.indexOf(file);
        if (index > -1) {
          this.staged.push(file);
          this.untracked.splice(index, 1);
          return "";
        }
        if (this.staged.includes(file)) {
          return ""; // Already staged
        }
        return `fatal: pathspec '${file}' did not match any files`;
      }

      case "commit": {
        if (this.staged.length === 0) {
          return "On branch " + this.currentBranch + "\nnothing to commit, working tree clean";
        }
        
        let msg = "Minor adjustments";
        const mIdx = args.indexOf("-m");
        if (mIdx !== -1 && args[mIdx + 1]) {
          msg = args.slice(mIdx + 1).join(" ").replace(/^["']|["']$/g, '');
        } else if (mIdx !== -1) {
          return "error: switch `m' requires a value";
        }

        const commitId = this.generateHash();
        const parentId = this.headCommit ? this.headCommit.id : null;
        
        const newCommit = {
          id: commitId,
          message: msg,
          parentId: parentId,
          branch: this.currentBranch,
          files: [...this.staged],
          timestamp: new Date().toLocaleTimeString()
        };

        this.commits.push(newCommit);
        this.headCommit = newCommit;
        const changesCount = this.staged.length;
        this.staged = []; // Reset staged files
        
        return `[${this.currentBranch} ${commitId}] ${msg}\n ${changesCount} file changed, ${changesCount * 10} insertions(+)`;
      }

      case "branch": {
        if (args.length === 0) {
          return this.branches.map(b => b === this.currentBranch ? `* \x1b[32m${b}\x1b[0m` : `  ${b}`).join("\n");
        }
        const branchName = args[0];
        if (this.branches.includes(branchName)) {
          return `fatal: A branch named '${branchName}' already exists.`;
        }
        this.branches.push(branchName);
        return "";
      }

      case "checkout": {
        if (args.length === 0) {
          return "error: checkout requires a branch or commit reference";
        }
        
        let branchName = args[0];
        let createNew = false;
        
        if (branchName === "-b" && args[1]) {
          branchName = args[1];
          createNew = true;
        }

        if (createNew) {
          if (this.branches.includes(branchName)) {
            return `fatal: A branch named '${branchName}' already exists.`;
          }
          this.branches.push(branchName);
          this.currentBranch = branchName;
          return `Switched to a new branch '${branchName}'`;
        }

        if (this.branches.includes(branchName)) {
          this.currentBranch = branchName;
          
          // Move head reference to the latest commit on this branch (if any exists)
          const branchCommits = this.commits.filter(c => c.branch === branchName);
          if (branchCommits.length > 0) {
            this.headCommit = branchCommits[branchCommits.length - 1];
          } else {
            // If branch is new and empty, inherit HEAD from main
            const mainCommits = this.commits.filter(c => c.branch === "main");
            if (mainCommits.length > 0) {
              this.headCommit = mainCommits[mainCommits.length - 1];
            }
          }
          
          return `Switched to branch '${branchName}'`;
        }
        return `error: pathspec '${branchName}' did not match any file(s) known to git`;
      }

      case "log": {
        if (this.commits.length === 0) {
          return "fatal: your current branch '" + this.currentBranch + "' does not have any commits yet";
        }
        // Return commits reversed (newest first)
        let output = "";
        const visibleCommits = [...this.commits].reverse();
        visibleCommits.forEach(c => {
          output += `\x1b[33mcommit ${c.id}\x1b[0m (HEAD -> ${c.branch})\nAuthor: DevOps Student <student@devopsverse.com>\nDate: ${c.timestamp}\n\n    ${c.message}\n\n`;
        });
        return output;
      }

      case "merge": {
        if (args.length === 0) {
          return "fatal: commit or branch reference expected for merge";
        }
        const sourceBranch = args[0];
        if (!this.branches.includes(sourceBranch)) {
          return `merge: ${sourceBranch} - not something we can merge`;
        }
        if (sourceBranch === this.currentBranch) {
          return "Already up to date.";
        }

        // Get latest commit of the branch to merge
        const sourceCommits = this.commits.filter(c => c.branch === sourceBranch);
        if (sourceCommits.length === 0) {
          return `Already up to date (no commits on '${sourceBranch}').`;
        }

        const latestSourceCommit = sourceCommits[sourceCommits.length - 1];
        const mergeCommitId = this.generateHash();
        
        const newCommit = {
          id: mergeCommitId,
          message: `Merge branch '${sourceBranch}' into ${this.currentBranch}`,
          parentId: this.headCommit ? this.headCommit.id : null,
          mergeParentId: latestSourceCommit.id,
          branch: this.currentBranch,
          files: [],
          timestamp: new Date().toLocaleTimeString()
        };

        this.commits.push(newCommit);
        this.headCommit = newCommit;
        return `Updating ${this.generateHash()}..${mergeCommitId}\nFast-forward\n Merge made by the 'recursive' strategy.`;
      }

      default:
        return `git: '${cmd}' is not a git command. See 'git --help'.`;
    }
  }
}
