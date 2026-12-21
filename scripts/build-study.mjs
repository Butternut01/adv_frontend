/** Builds every variant of the performance study; the plain builds include a bundle map, stats.html. */
import { spawnSync } from 'node:child_process';

for (const mode of ['initial', 'memo', 'production']) {
  for (const flag of ['ANALYZE', 'PROFILE']) {
    const { status } = spawnSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--mode', mode], {
      stdio: 'inherit',
      env: { ...process.env, [flag]: '1' },
    });
    if (status !== 0) process.exit(status ?? 1);
  }
}
