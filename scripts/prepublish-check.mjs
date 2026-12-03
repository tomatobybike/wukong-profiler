#!/usr/bin/env node
import { spawnSync } from 'node:child_process'

const run = (command, args = [], { allowFailure = false, shell = false } = {}) => {
  const result = spawnSync(command, args, {
    stdio: 'inherit',
    shell,
  })

  if (result.error) throw result.error

  const status = result.status ?? 1
  if (!allowFailure && status !== 0) process.exit(status)
}

// Windows 下 yarn 是 .cmd，需要 shell 解析；macOS/Linux 直接执行。
// node 一律用 process.execPath，避免各平台查找 node 的差异。
run('yarn', ['test'], { shell: process.platform === 'win32' })
run(process.execPath, ['bin/wukong-profiler', '--version'])
run(process.execPath, ['bin/wukong-profiler', '--help'])
run(process.execPath, ['bin/wukong-profiler', 'report', './profile.json'], {
  allowFailure: true,
})
