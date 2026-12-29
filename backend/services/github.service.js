const env = require('../config/env');
const { AppError } = require('../middleware/error.middleware');

function githubHeaders() {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'PORTIFY-App/1.0',
  };
  if (env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${env.GITHUB_TOKEN}`;
  }
  return headers;
}

async function fetchGitHubProfile(username) {
  const cleanUsername = String(username || '').trim().replace(/^@/, '');
  if (!/^[a-zA-Z0-9-]{1,39}$/.test(cleanUsername)) {
    throw new AppError('Please provide a valid GitHub username.', 400);
  }

  const [userRes, reposRes] = await Promise.all([
    fetch(`https://api.github.com/users/${encodeURIComponent(cleanUsername)}`, { headers: githubHeaders() }),
    fetch(`https://api.github.com/users/${encodeURIComponent(cleanUsername)}/repos?sort=updated&per_page=12`, {
      headers: githubHeaders(),
    }),
  ]);

  if (userRes.status === 404) {
    throw new AppError(`GitHub user "${cleanUsername}" was not found.`, 404);
  }
  if (userRes.status === 403) {
    throw new AppError('GitHub API rate limit exceeded. Configure GITHUB_TOKEN on the server for higher limits.', 429);
  }
  if (!userRes.ok) {
    throw new AppError('Unable to reach GitHub API right now.', 502);
  }

  const user = await userRes.json();
  const reposRaw = reposRes.ok ? await reposRes.json() : [];

  const repositories = (Array.isArray(reposRaw) ? reposRaw : [])
    .filter((r) => !r.fork)
    .sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0))
    .slice(0, 8)
    .map((repo) => ({
      name: repo.name,
      description: repo.description || `Open-source ${repo.language || 'software'} project built on GitHub.`,
      technologies: [repo.language, ...(repo.topics || []).slice(0, 4)].filter(Boolean),
      githubUrl: repo.html_url,
      liveDemoUrl: repo.homepage || '',
      stars: repo.stargazers_count || 0,
      forks: repo.forks_count || 0,
      updatedAt: repo.updated_at,
    }));

  return {
    profile: {
      username: user.login,
      fullName: user.name || user.login,
      bio: user.bio || '',
      avatarUrl: user.avatar_url || '',
      location: user.location || '',
      websiteUrl: user.blog || '',
      githubUrl: user.html_url,
      publicRepos: user.public_repos || 0,
      followers: user.followers || 0,
    },
    repositories,
  };
}

module.exports = { fetchGitHubProfile };
