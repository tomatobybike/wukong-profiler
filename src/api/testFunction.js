// testFunction.mjs
import { createProfiler } from '../index.mjs'

const traceFile = 'trace.json'
const hotThreshold = 0.8
const failOnHot = true

// 创建 Profiler，可全局配置
const profiler = createProfiler({
  enabled: true,
  verbose: true,
  flame: true,
  traceFile,
  hotThreshold,
  failOnHot,
})

const { step: measure } = profiler

// 被测试函数
function heavyComputation(n) {
  let sum = 0
  for (let i = 0; i < n * 1e6; i++) sum += i
  return sum
}

function nestedComputation(n) {
  return measure('nestedComputation', () => {
    const a = measure('heavyComputation', () => heavyComputation(n))
    const b = measure('heavyComputation_half', () => heavyComputation(n / 2))
    return a + b
  })
}

// === 测试入口 ===
measure('Test: heavyComputation', () => heavyComputation(5))
measure('Test: nestedComputation', () => nestedComputation(3))

// 完成并输出总耗时；traceFile 已由 createProfiler 自动导出
const result = profiler.end('Total Test')
console.log(`Chrome Trace 已生成: ${traceFile}`)

// HOT 步骤触发 CI 非零退出码
const anyHot = result.events.some(
  (event) => event.duration / result.total >= hotThreshold
)
if (anyHot && failOnHot) {
  console.error('🔥 HOT step detected! Exiting with code 1.')
  process.exit(1)
}
