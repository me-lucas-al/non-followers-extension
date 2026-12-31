const DTSG_TOKEN_PATTERN = /"DTSGInitialData"\s*,\s*\[\s*\]\s*,\s*\{[^}]*"token"\s*:\s*"([^"]+)"/
const ROLLOUT_HASH_PATTERN = /"rollout_hash"\s*:\s*"([^"]+)"/

const decodeJsonToken = (rawToken) => {
  try {
    return JSON.parse(`"${rawToken}"`)
  } catch {
    return rawToken
  }
}

const matchToken = (sourceText, pattern) => {
  const rawMatch = sourceText.match(pattern)?.[1]
  return rawMatch ? decodeJsonToken(rawMatch) : null
}

export const computeJazoest = (sourceToken) => {
  if (!sourceToken) return null
  const codePointSum = [...sourceToken].reduce((total, character) => total + character.charCodeAt(0), 0)
  return `2${codePointSum}`
}

export const extractPageTokens = (inlineScriptTexts) => {
  let fbDtsg = null
  let ajaxRolloutHash = null

  for (const scriptText of inlineScriptTexts) {
    if (!scriptText) continue
    fbDtsg ??= matchToken(scriptText, DTSG_TOKEN_PATTERN)
    ajaxRolloutHash ??= matchToken(scriptText, ROLLOUT_HASH_PATTERN)
    if (fbDtsg && ajaxRolloutHash) break
  }

  return { fbDtsg, ajaxRolloutHash }
}
