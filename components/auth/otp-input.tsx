"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { verifyOTP, sendOTP } from "@/lib/countries"
import { useAuthStore } from "@/lib/auth-store"
import { Loader2, ArrowLeft } from "lucide-react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

const otpSchema = z.object({
  otp: z.array(z.string().length(1)).length(6),
})

type OTPFormData = z.infer<typeof otpSchema>

interface OTPInputProps {
  phone: string
  countryCode: string
  onBack: () => void
}

export function OTPInput({ phone, countryCode, onBack }: OTPInputProps) {
  const { toast } = useToast()
  const { setUser, setLoading } = useAuthStore()
  const [isVerifying, setIsVerifying] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [countdown, setCountdown] = useState(30)
  
  // ✅ Allow null in ref array
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  const { control, handleSubmit, setValue, watch } = useForm<OTPFormData>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: ["", "", "", "", "", ""] },
    mode: "onChange",
  })

  const otp = watch("otp")

  // Focus first input on mount
  useEffect(() => {
    inputRefs.current[0]?.focus()
  }, [])

  // Countdown timer
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [countdown])

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handleInputChange = (index: number, value: string) => {
    const val = value.replace(/[^0-9]/g, "").slice(0, 1)
    setValue(`otp.${index}` as const, val)

    // Move to next input if value entered
    if (val && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }

    // Auto-submit if all filled
    const otpCode = [...otp]
    otpCode[index] = val
    if (otpCode.every((digit) => digit !== "")) {
      handleVerifyOTP({ otp: otpCode })
    }
  }

  const handleVerifyOTP = async (data: OTPFormData) => {
    const otpCode = data.otp.join("")
    setIsVerifying(true)
    setLoading(true)
    try {
      const isValid = await verifyOTP(phone, countryCode, otpCode)
      if (isValid) {
        setUser({ id: `user_${Date.now()}`, phone, countryCode, isAuthenticated: true })
        toast({ title: "Success", description: "Phone verified successfully!" })
      } else {
        toast({ title: "Invalid OTP", description: "Please try again.", variant: "destructive" })
        inputRefs.current.forEach((input, i) => setValue(`otp.${i}` as const, ""))
        inputRefs.current[0]?.focus()
      }
    } catch {
      toast({ title: "Error", description: "Verification failed.", variant: "destructive" })
    } finally {
      setIsVerifying(false)
      setLoading(false)
    }
  }

  const handleResendOTP = async () => {
    setIsResending(true)
    try {
      const success = await sendOTP(phone, countryCode)
      if (success) {
        toast({ title: "OTP Resent", description: `New code sent to ${countryCode}${phone}` })
        setCountdown(30)
        inputRefs.current.forEach((input, i) => setValue(`otp.${i}` as const, ""))
        inputRefs.current[0]?.focus()
      } else throw new Error("Failed to resend OTP")
    } catch {
      toast({ title: "Error", description: "Failed to resend OTP", variant: "destructive" })
    } finally {
      setIsResending(false)
    }
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center relative">
        <Button variant="ghost" size="sm" onClick={onBack} className="absolute left-4 top-1/2 -translate-y-1/2">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <CardTitle className="text-2xl font-bold">Verify Phone</CardTitle>
        <CardDescription>
          Enter the 6-digit code sent to {countryCode}{phone}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(handleVerifyOTP)} className="space-y-4">
          <div className="space-y-2">
            <Label>Verification Code</Label>
            <div className="flex gap-2 justify-center">
              {Array.from({ length: 6 }).map((_, index) => (
                <Controller
                  key={index}
                  name={`otp.${index}` as const}
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      ref={(el) => (inputRefs.current[index] = el)} // ✅ TS error fixed
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={field.value || ""}
                      onChange={(e) => handleInputChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      className="w-12 h-12 text-center text-lg font-semibold"
                      disabled={isVerifying}
                    />
                  )}
                />
              ))}
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={otp.some((d) => !d) || isVerifying}>
            {isVerifying ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Verifying...
              </>
            ) : (
              "Verify Code"
            )}
          </Button>

          <div className="text-center">
            <Button
              variant="link"
              onClick={handleResendOTP}
              disabled={countdown > 0 || isResending}
              className="text-sm"
            >
              {isResending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Resending...
                </>
              ) : countdown > 0 ? (
                `Resend code in ${countdown}s`
              ) : (
                "Resend code"
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
