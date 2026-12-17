/** Cartly checkout amounts are major-unit decimals with two settlement digits.
 * Round once, half away from zero, as the API's Decimal.toFixed(2) does. */
export function minorUnits(amount: string): bigint {
  const match = /^(-?)(\d+)(?:\.(\d+))?$/.exec(amount)
  if (!match) throw new RangeError("Invalid decimal amount")
  const [, sign, whole, fraction = ""] = match
  const digits = fraction.padEnd(3, "0")
  const units = BigInt(whole + digits.slice(0, 2)) + (digits.charAt(2) >= "5" ? 1n : 0n)
  return sign ? -units : units
}

export function majorUnits(units: bigint): string {
  const digits = (units < 0n ? -units : units).toString().padStart(3, "0")
  return `${units < 0n ? "-" : ""}${digits.slice(0, -2)}.${digits.slice(-2)}`
}
