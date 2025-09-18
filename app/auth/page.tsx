"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { PhoneInput } from "@/components/auth/phone-input"
import { OTPInput } from "@/components/auth/otp-input"
import { useAuthStore } from "@/lib/auth-store"

export default function AuthPage() {
  const [step, setStep] = useState<"phone" | "otp">("phone")
  const [phoneData, setPhoneData] = useState({ phone: "", countryCode: "" })
  const { user } = useAuthStore()
  const router = useRouter()

  useEffect(() => {
    if (user?.isAuthenticated) {
      router.push("/dashboard")
    }
  }, [user, router])

  const handleOTPSent = (phone: string, countryCode: string) => {
    setPhoneData({ phone, countryCode })
    setStep("otp")
  }

  const handleBack = () => {
    setStep("phone")
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      {step === "phone" ? (
        <PhoneInput onOTPSent={handleOTPSent} />
      ) : (
        <OTPInput phone={phoneData.phone} countryCode={phoneData.countryCode} onBack={handleBack} />
      )}
    </div>
  )
}
