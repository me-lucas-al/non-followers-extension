import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSerialTaskQueue } from '../src/shared/serial-task-queue.js'

class FakeHaltingError extends Error {}

const createFakeClock = () => {
  let currentTime = 100000
  return {
    advanceTime: (milliseconds) => {
      currentTime += milliseconds
    },
    readCurrentTime: () => currentTime,
    waitMilliseconds: async (milliseconds) => {
      currentTime += milliseconds
    },
  }
}

const createQueue = (fakeClock) =>
  createSerialTaskQueue({
    minimumIntervalMs: 1000,
    readHaltDurationMs: (taskError) => (taskError instanceof FakeHaltingError ? 60000 : 0),
    waitMilliseconds: fakeClock.waitMilliseconds,
    readCurrentTime: fakeClock.readCurrentTime,
  })

test('runs tasks one at a time and keeps going after an ordinary failure', async () => {
  const enqueueTask = createQueue(createFakeClock())
  const finishedTasks = []

  await Promise.allSettled([
    enqueueTask(async () => finishedTasks.push('first')),
    enqueueTask(async () => {
      throw new Error('ordinary failure')
    }),
    enqueueTask(async () => finishedTasks.push('third')),
  ])

  assert.deepEqual(finishedTasks, ['first', 'third'])
})

test('rejects pending tasks without running them after a halting error', async () => {
  const enqueueTask = createQueue(createFakeClock())
  let startedTaskCount = 0

  const settledTasks = await Promise.allSettled([
    enqueueTask(async () => {
      startedTaskCount += 1
      throw new FakeHaltingError()
    }),
    enqueueTask(async () => {
      startedTaskCount += 1
    }),
  ])

  assert.equal(startedTaskCount, 1)
  assert.ok(settledTasks.every((settledTask) => settledTask.reason instanceof FakeHaltingError))
})

test('resumes running tasks after the halt period ends', async () => {
  const fakeClock = createFakeClock()
  const enqueueTask = createQueue(fakeClock)

  await assert.rejects(
    enqueueTask(async () => {
      throw new FakeHaltingError()
    }),
    FakeHaltingError,
  )
  fakeClock.advanceTime(60001)

  assert.equal(await enqueueTask(async () => 'ran again'), 'ran again')
})
