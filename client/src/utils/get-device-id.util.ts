import Cookies from 'js-cookie'
import { randomUUID } from './random-uuid.util'

export function getDeviceId(): string {
  const key = 'deviceId'
  let deviceId = Cookies.get(key)

  if (!deviceId) {
    deviceId = randomUUID()
    Cookies.set(key, deviceId)
  }

  return deviceId
}
