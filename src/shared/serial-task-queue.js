export const createSerialTaskQueue = ({ minimumIntervalMs, readHaltDurationMs, waitMilliseconds, readCurrentTime }) => {
  let queueTail = Promise.resolve()
  let lastTaskFinishedAt = 0
  let haltingError = null
  let haltedUntil = 0

  const haltQueueAfter = (taskError) => {
    const haltDurationMs = readHaltDurationMs(taskError)
    if (haltDurationMs <= 0) return
    haltingError = taskError
    haltedUntil = readCurrentTime() + haltDurationMs
  }

  const runAfterInterval = async (queuedTask) => {
    if (haltingError && readCurrentTime() < haltedUntil) throw haltingError

    const elapsedSinceLastTask = readCurrentTime() - lastTaskFinishedAt
    if (elapsedSinceLastTask < minimumIntervalMs) await waitMilliseconds(minimumIntervalMs - elapsedSinceLastTask)
    try {
      return await queuedTask()
    } catch (taskError) {
      haltQueueAfter(taskError)
      throw taskError
    } finally {
      lastTaskFinishedAt = readCurrentTime()
    }
  }

  return (queuedTask) => {
    const scheduledTask = queueTail.then(() => runAfterInterval(queuedTask))
    queueTail = scheduledTask.catch(() => undefined)
    return scheduledTask
  }
}
