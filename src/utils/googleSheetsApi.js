/**
 * Google Sheets + Google Drive (Apps Script Web App) API Client
 * Uses text/plain POST payloads to avoid CORS preflight failures with Google Apps Script.
 */

export function normalizeScriptUrl(scriptUrl) {
  return String(scriptUrl || '')
    .trim()
    .replace(/^['"]+|['"]+$/g, '')
    .trim()
}

export function isCloudEnabled(scriptUrl) {
  const clean = normalizeScriptUrl(scriptUrl)
  return Boolean(clean && clean.startsWith('https://script.google.com/') && !clean.includes('xxxxx'))
}

export async function fetchPublicData(scriptUrl) {
  const clean = normalizeScriptUrl(scriptUrl)
  if (!isCloudEnabled(clean)) return null
  const url = `${clean}?action=getPublicData&_t=${Date.now()}`
  const res = await fetch(url, { method: 'GET', redirect: 'follow' })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  if (!data.ok) throw new Error(data.error || 'Failed to fetch wedding data')
  return data
}

export async function fetchAdminData(scriptUrl, pin) {
  const clean = normalizeScriptUrl(scriptUrl)
  if (!isCloudEnabled(clean)) {
    throw new Error('ยังไม่ได้ตั้งค่า Google Apps Script URL')
  }
  const url = `${clean}?action=getAdminData&pin=${encodeURIComponent(pin)}&_t=${Date.now()}`
  const res = await fetch(url, { method: 'GET', redirect: 'follow' })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  if (!data.ok) throw new Error(data.error || 'ไม่สามารถดึงข้อมูล Admin ได้')
  return data
}

export async function postToSheet(scriptUrl, action, payload) {
  const clean = normalizeScriptUrl(scriptUrl)
  if (!isCloudEnabled(clean)) return null
  const res = await fetch(clean, {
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
