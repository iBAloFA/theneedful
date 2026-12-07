export interface RepoConfig {
  owner: string
  repo: string
  branch: string
}

export interface AccessInfo {
  login: string
  avatarUrl: string
  canPush: boolean
  defaultBranch: string
  htmlUrl: string
}

export interface RemoteFile {
  content: string
  sha: string
}

export interface CommitResult {
  sha: string
  htmlUrl: string
}

const API = 'https://api.github.com'

function tokenFix(repo: RepoConfig, detail?: string): string {
  const lead = detail ? `${detail.replace(/\.$/, '')}. ` : ''
  return `${lead}The token needs Contents: Read and write for ${repo.owner}/${repo.repo}. Edit the token on GitHub, then try again.`
}

export function defaultRepoConfig(): RepoConfig {
  return {
    owner: (import.meta.env.VITE_GITHUB_OWNER as string) || 'iBAloFA',
    repo: (import.meta.env.VITE_GITHUB_REPO as string) || 'theneedful',
    branch: (import.meta.env.VITE_GITHUB_BRANCH as string) || 'main',
  }
}

async function request(token: string, path: string, init?: RequestInit): Promise<Response> {
  const response = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  })
  return response
}

export async function verifyAccess(token: string, repo: RepoConfig): Promise<AccessInfo> {
  const userResponse = await request(token, '/user')
  if (!userResponse.ok) throw new Error('That token is not valid. Check it has not expired.')
  const user = (await userResponse.json()) as { login: string; avatar_url: string }

  const repoResponse = await request(token, `/repos/${repo.owner}/${repo.repo}`)
  if (repoResponse.status === 404) {
    throw new Error(`Repository ${repo.owner}/${repo.repo} was not found or the token cannot see it.`)
  }
  if (!repoResponse.ok) throw new Error('Could not read the repository. Check the token scopes.')
  const data = (await repoResponse.json()) as {
    permissions?: { push?: boolean }
    default_branch?: string
    html_url: string
  }

  return {
    login: user.login,
    avatarUrl: user.avatar_url,
    canPush: Boolean(data.permissions?.push),
    defaultBranch: data.default_branch || repo.branch,
    htmlUrl: data.html_url,
  }
}

export async function getFile(token: string, repo: RepoConfig, path: string): Promise<RemoteFile | null> {
  const response = await request(
    token,
    `/repos/${repo.owner}/${repo.repo}/contents/${path}?ref=${encodeURIComponent(repo.branch)}`,
  )
  if (response.status === 404) return null
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      const body = (await response.json().catch(() => ({}))) as { message?: string }
      throw new Error(tokenFix(repo, body.message))
    }
    throw new Error(`Could not load ${path} from GitHub.`)
  }
  const data = (await response.json()) as { content?: string; sha: string }
  return { content: decodeBase64(data.content || ''), sha: data.sha }
}

export async function putFile(
  token: string,
  repo: RepoConfig,
  path: string,
  content: string,
  message: string,
  sha?: string,
): Promise<CommitResult> {
  const response = await request(token, `/repos/${repo.owner}/${repo.repo}/contents/${path}`, {
    method: 'PUT',
    body: JSON.stringify({
      message,
      content: encodeBase64(content),
      branch: repo.branch,
      ...(sha ? { sha } : {}),
    }),
  })
  if (response.status === 409) {
    throw new Error('Someone published just before you. Reload the published content and try again.')
  }
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { message?: string }
    if (response.status === 401 || response.status === 403) throw new Error(tokenFix(repo, body.message))
    throw new Error(body.message || 'GitHub rejected the commit.')
  }
  const data = (await response.json()) as { commit: { sha: string; html_url: string } }
  return { sha: data.commit.sha, htmlUrl: data.commit.html_url }
}

function encodeBase64(value: string): string {
  const bytes = new TextEncoder().encode(value)
  let binary = ''
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte)
  })
  return btoa(binary)
}

function decodeBase64(value: string): string {
  const cleaned = value.replace(/\s/g, '')
  const binary = atob(cleaned)
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

export async function compressImage(file: File, maxEdge = 1400): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Could not process that image.')
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Could not compress that image.'))),
      'image/jpeg',
      0.85,
    )
  })
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = String(reader.result || '')
      resolve(result.slice(result.indexOf(',') + 1))
    }
    reader.onerror = () => reject(new Error('Could not read that file.'))
    reader.readAsDataURL(blob)
  })
}

export async function uploadImage(
  token: string,
  repo: RepoConfig,
  file: File,
  name: string,
): Promise<{ path: string; commitUrl: string }> {
  const blob = await compressImage(file)
  if (blob.size > 1_800_000) throw new Error('That image is still too large after compression. Try a smaller file.')
  const base64 = await blobToBase64(blob)
  const safeName = name.replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'image'
  const path = `public/images/uploads/${Date.now()}-${safeName}.jpg`

  const response = await request(token, `/repos/${repo.owner}/${repo.repo}/contents/${path}`, {
    method: 'PUT',
    body: JSON.stringify({
      message: `image: add ${safeName}`,
      content: base64,
      branch: repo.branch,
    }),
  })
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { message?: string }
    if (response.status === 401 || response.status === 403) throw new Error(tokenFix(repo, body.message))
    throw new Error(body.message || 'Image upload failed.')
  }
  const data = (await response.json()) as { commit: { html_url: string } }
  return { path: path.replace(/^public\//, ''), commitUrl: data.commit.html_url }
}
