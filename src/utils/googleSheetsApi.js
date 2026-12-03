/**
 * Google Sheets + Google Drive (Apps Script Web App) API Client
 * Uses text/plain POST payloads to avoid CORS preflight failures with Google Apps Script.
 */

export function isCloudEnabled(scriptUrl) {
  return Boolean(scriptUrl && scriptUrl.trim().startsWith('https://script.google.com/'))
}

export async function fetchPublicData(scriptUrl) {
  if (!isCloudEnabled(scriptUrl)) return null
  const url = `${scriptUrl.trim()}?action=getPublicData&_t=${Date.now()}`
  const res = await fetch(url, { method: 'GET', redirect: 'follow' })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  if (!data.ok) throw new Error(data.error || 'Failed to fetch wedding data')
  return data
}

export async function fetchAdminData(scriptUrl, pin) {
  if (!isCloudEnabled(scriptUrl)) {
    throw new Error('ยังไม่ได้ตั้งค่า Google Apps Script URL')
  }
  const url = `${scriptUrl.trim()}?action=getAdminData&pin=${encodeURIComponent(pin)}&_t=${Date.now()}`
  const res = await fetch(url, { method: 'GET', redirect: 'follow' })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  if (!data.ok) throw new Error(data.error || 'ไม่สามารถดึงข้อมูล Admin ได้')
  return data
}

export async function postToSheet(scriptUrl, action, payload) {
  if (!isCloudEnabled(scriptUrl)) return null
  const res = await fetch(scriptUrl.trim(), {
    method: 'POST',
    redirect: 'follow',
    headers: {
      // Important: text/plain avoids CORS OPTIONS preflight on Google Apps Script
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify({ action, payload }),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  if (!data.ok) throw new Error(data.error || `Action ${action} failed`)
  return data
}
