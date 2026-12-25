import { writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const ci = process.env.WORKERS_CI_COMMIT_SHA
const ref =
  ci ||
  process.env.HANS_BUILD_REVISION ||
  execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
if (!/^[a-f0-9]{40}$/i.test(ref)) throw Error('Missing or invalid commit SHA')
writeFileSync(
  'dist/worker-version.json',
  JSON.stringify({
    revision: ref.slice(0, 12),
    source: ci ? 'workers-builds' : process.env.HANS_BUILD_REVISION ? 'manual-github' : 'local',
  }),
)
