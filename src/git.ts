import { simpleGit, SimpleGit } from "simple-git";

export function getGit(): SimpleGit {
  return simpleGit({ baseDir: process.cwd() });
}

export async function ensureGitRepo(git: SimpleGit): Promise<void> {
  const isRepo = await git.checkIsRepo();
  if (!isRepo) {
    throw new Error("Current directory is not a git repository.");
  }
}

export async function getHead(git: SimpleGit): Promise<string> {
  return (await git.revparse(["HEAD"])) .trim();
}

export async function createCheckpoint(git: SimpleGit, label: string): Promise<string> {
  await git.raw(["tag", "-f", label]);
  return label;
}

export async function listChangedFilesSince(git: SimpleGit, baseRef: string): Promise<string[]> {
  const diff = await git.diff(["--name-only", `${baseRef}..HEAD`]);
  return diff.split("\n").map((x) => x.trim()).filter(Boolean);
}

export async function getNumstatSince(
  git: SimpleGit,
  baseRef: string
): Promise<Array<{ file: string; added: number; removed: number }>> {
  const raw = await git.diff(["--numstat", `${baseRef}..HEAD`]);

  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [addedRaw, removedRaw, file] = line.split(/\s+/, 3);
      return {
        file,
        added: Number.isNaN(Number(addedRaw)) ? 0 : Number(addedRaw),
        removed: Number.isNaN(Number(removedRaw)) ? 0 : Number(removedRaw)
      };
    });
}

export async function rollbackToRef(git: SimpleGit, ref: string): Promise<void> {
  await git.reset(["--hard", ref]);
}
