export class VirtualFilesystem {
  constructor() {
    this.root = {
      name: "/",
      isDir: true,
      children: {
        home: {
          name: "home",
          isDir: true,
          children: {
            ubuntu: {
              name: "ubuntu",
              isDir: true,
              children: {
                projects: {
                  name: "projects",
                  isDir: true,
                  children: {}
                }
              }
            }
          }
        },
        tmp: {
          name: "tmp",
          isDir: true,
          children: {}
        },
        var: {
          name: "var",
          isDir: true,
          children: {
            log: {
              name: "log",
              isDir: true,
              children: {
                "syslog": { name: "syslog", isDir: false, content: "Jul 19 12:00:01 ubuntu systemd[1]: Starting Periodic Command Scheduler...\nJul 19 12:00:05 ubuntu dockerd[830]: API listening on /var/run/docker.sock\nJul 19 12:02:15 ubuntu cron[101]: (root) CMD (bash /home/ubuntu/backup.sh)", owner: "root", permissions: "640" }
              }
            }
          }
        }
      }
    };
    this.currentPath = ["home", "ubuntu"];
  }

  // Get node at path
  getNode(pathArray) {
    let current = this.root;
    for (let part of pathArray) {
      if (!current.children || !current.children[part]) {
        return null;
      }
      current = current.children[part];
    }
    return current;
  }

  getPathString() {
    return "/" + this.currentPath.join("/");
  }

  execute(commandLine) {
    const tokens = commandLine.trim().split(/\s+/);
    if (tokens.length === 0 || !tokens[0]) return "";
    const cmd = tokens[0];
    const args = tokens.slice(1);

    switch (cmd) {
      case "pwd":
        return this.getPathString();

      case "ls": {
        const targetNode = this.getNode(this.currentPath);
        if (!targetNode || !targetNode.children) return "Error: invalid state";
        const names = Object.keys(targetNode.children);
        if (names.length === 0) return "";
        return names.map(name => {
          const node = targetNode.children[name];
          if (node.isDir) {
            return `\x1b[34m${name}/\x1b[0m`; // ANSI blue color mock
          }
          return name;
        }).join("  ");
      }

      case "cd": {
        const dest = args[0] || "/home/ubuntu";
        if (dest === "/") {
          this.currentPath = [];
          return "";
        }
        
        let targetParts = [...this.currentPath];
        if (dest.startsWith("/")) {
          targetParts = dest.split("/").filter(x => x);
        } else {
          const relativeParts = dest.split("/");
          for (let part of relativeParts) {
            if (part === "." || !part) continue;
            if (part === "..") {
              if (targetParts.length > 0) targetParts.pop();
            } else {
              targetParts.push(part);
            }
          }
        }

        const node = this.getNode(targetParts);
        if (node && node.isDir) {
          this.currentPath = targetParts;
          return "";
        }
        return `cd: no such file or directory: ${dest}`;
      }

      case "mkdir": {
        if (args.length === 0) return "mkdir: missing operand";
        const dirName = args[0];
        const currentDir = this.getNode(this.currentPath);
        if (currentDir.children[dirName]) {
          return `mkdir: cannot create directory '${dirName}': File exists`;
        }
        currentDir.children[dirName] = {
          name: dirName,
          isDir: true,
          children: {},
          owner: "ubuntu",
          permissions: "755"
        };
        return "";
      }

      case "touch": {
        if (args.length === 0) return "touch: missing file operand";
        const fileName = args[0];
        const currentDir = this.getNode(this.currentPath);
        if (!currentDir.children[fileName]) {
          currentDir.children[fileName] = {
            name: fileName,
            isDir: false,
            content: "",
            owner: "ubuntu",
            permissions: "644"
          };
        }
        return "";
      }

      case "cat": {
        if (args.length === 0) return "cat: missing file operand";
        const fileName = args[0];
        const currentDir = this.getNode(this.currentPath);
        const node = currentDir.children[fileName];
        if (!node) return `cat: ${fileName}: No such file or directory`;
        if (node.isDir) return `cat: ${fileName}: Is a directory`;
        return node.content || "(empty file)";
      }

      case "rm": {
        if (args.length === 0) return "rm: missing operand";
        const isRecursive = args.includes("-rf") || args.includes("-r");
        const target = args.filter(x => !x.startsWith("-"))[0];
        if (!target) return "rm: missing operand";
        
        const currentDir = this.getNode(this.currentPath);
        const node = currentDir.children[target];
        if (!node) return `rm: cannot remove '${target}': No such file or directory`;
        if (node.isDir && !isRecursive) {
          return `rm: cannot remove '${target}': Is a directory`;
        }
        delete currentDir.children[target];
        return "";
      }

      case "chmod": {
        if (args.length < 2) return "chmod: missing operand";
        const perms = args[0];
        const target = args[1];
        const currentDir = this.getNode(this.currentPath);
        const node = currentDir.children[target];
        if (!node) return `chmod: cannot access '${target}': No such file or directory`;
        node.permissions = perms;
        return "";
      }

      case "chown": {
        if (args.length < 2) return "chown: missing operand";
        const owner = args[0];
        const target = args[1];
        const currentDir = this.getNode(this.currentPath);
        const node = currentDir.children[target];
        if (!node) return `chown: cannot access '${target}': No such file or directory`;
        node.owner = owner;
        return "";
      }

      case "echo": {
        // Simple mock of echo "content" > file or echo "content" >> file
        const fullString = args.join(" ");
        const redirectIndex = fullString.indexOf(">");
        const appendRedirectIndex = fullString.indexOf(">>");
        
        if (redirectIndex !== -1) {
          const isAppend = appendRedirectIndex !== -1;
          const splitChar = isAppend ? ">>" : ">";
          const parts = fullString.split(splitChar);
          const rawContent = parts[0].trim().replace(/^["']|["']$/g, '');
          const destFile = parts[1].trim();

          const currentDir = this.getNode(this.currentPath);
          if (!currentDir.children[destFile]) {
            currentDir.children[destFile] = {
              name: destFile,
              isDir: false,
              content: "",
              owner: "ubuntu",
              permissions: "644"
            };
          }

          if (isAppend) {
            currentDir.children[destFile].content += "\n" + rawContent;
          } else {
            currentDir.children[destFile].content = rawContent;
          }
          return "";
        }
        return fullString.replace(/^["']|["']$/g, '');
      }

      case "grep": {
        if (args.length < 2) return "grep: missing pattern or file";
        const pattern = args[0].replace(/^["']|["']$/g, '');
        const targetFile = args[1];
        const currentDir = this.getNode(this.currentPath);
        const node = currentDir.children[targetFile];
        if (!node) return `grep: ${targetFile}: No such file or directory`;
        if (node.isDir) return `grep: ${targetFile}: Is a directory`;
        
        const lines = node.content.split("\n");
        const matches = lines.filter(l => l.includes(pattern));
        return matches.join("\n");
      }

      default:
        return `${cmd}: command not found. (Hint: Try pwd, ls, cd, mkdir, touch, cat, echo, grep, chmod, or chown)`;
    }
  }
}
