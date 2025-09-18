export interface Country {
  name: string
  code: string
  dialCode: string
  flag: string
}

// Simulate API call to fetch countries
export const fetchCountries = async (): Promise<Country[]> => {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 500))

  return [
    { name: "United States", code: "US", dialCode: "+1", flag: "🇺🇸" },
    { name: "United Kingdom", code: "GB", dialCode: "+44", flag: "🇬🇧" },
    { name: "India", code: "IN", dialCode: "+91", flag: "🇮🇳" },
    { name: "Canada", code: "CA", dialCode: "+1", flag: "🇨🇦" },
    { name: "Australia", code: "AU", dialCode: "+61", flag: "🇦🇺" },
    { name: "Germany", code: "DE", dialCode: "+49", flag: "🇩🇪" },
    { name: "France", code: "FR", dialCode: "+33", flag: "🇫🇷" },
    { name: "Japan", code: "JP", dialCode: "+81", flag: "🇯🇵" },
    { name: "South Korea", code: "KR", dialCode: "+82", flag: "🇰🇷" },
    { name: "Brazil", code: "BR", dialCode: "+55", flag: "🇧🇷" },
  ]
}

// Simulate OTP sending
export const sendOTP = async (phone: string, countryCode: string): Promise<boolean> => {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 1000))

  // Always return success for demo
  console.log(`OTP sent to ${countryCode}${phone}`)
  return true
}

// Simulate OTP verification
export const verifyOTP = async (phone: string, countryCode: string, otp: string): Promise<boolean> => {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 1500))

  // Accept any 6-digit OTP for demo
  return otp.length === 6 && /^\d+$/.test(otp)
}
