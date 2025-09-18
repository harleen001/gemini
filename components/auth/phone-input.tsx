"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { fetchCountries, sendOTP, type Country } from "@/lib/countries"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Loader2 } from "lucide-react"

const phoneSchema = z.object({
  countryCode: z.string().min(1, "Please select a country"),
  phone: z
    .string()
    .min(10, "Phone number must be at least 10 digits")
    .regex(/^\d+$/, "Phone number must contain only digits"),
})

type PhoneFormData = z.infer<typeof phoneSchema>

interface PhoneInputProps {
  onOTPSent: (phone: string, countryCode: string) => void
}

export function PhoneInput({ onOTPSent }: PhoneInputProps) {
  const [countries, setCountries] = useState<Country[]>([])
  const [isLoadingCountries, setIsLoadingCountries] = useState(true)
  const [isSendingOTP, setIsSendingOTP] = useState(false)
  const { toast } = useToast()

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<PhoneFormData>({
    resolver: zodResolver(phoneSchema),
    mode: "onChange",
    defaultValues: {
      countryCode: "+91", // default India
      phone: "",
    },
  })

  useEffect(() => {
    const loadCountries = async () => {
      try {
        const countryData = await fetchCountries()
        setCountries(countryData)
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to load countries. Please refresh the page.",
          variant: "destructive",
        })
      } finally {
        setIsLoadingCountries(false)
      }
    }

    loadCountries()
  }, [toast])

  const onSubmit = async (data: PhoneFormData) => {
    setIsSendingOTP(true)

    try {
      const success = await sendOTP(data.phone, data.countryCode)

      if (success) {
        toast({
          title: "OTP Sent",
          description: `Verification code sent to ${data.countryCode}${data.phone}`,
        })
        onOTPSent(data.phone, data.countryCode)
      } else {
        throw new Error("Failed to send OTP")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send OTP. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSendingOTP(false)
    }
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold">Welcome to Gemini Chat</CardTitle>
        <CardDescription>Enter your phone number to get started</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Country select */}
          <div className="space-y-2">
            <Label htmlFor="country">Country</Label>
            <Controller
              name="countryCode"
              control={control}
              render={({ field }) => (
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                  disabled={isLoadingCountries}
                >
                  <SelectTrigger>
                    <SelectValue
                      placeholder={
                        isLoadingCountries ? "Loading countries..." : "Select country"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {countries.map((country) => (
                      <SelectItem key={country.code} value={country.dialCode}>
                        <div className="flex items-center gap-2">
                          <span>{country.flag}</span>
                          <span>{country.name}</span>
                          <span className="text-muted-foreground">
                            ({country.dialCode})
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.countryCode && (
              <p className="text-sm text-destructive">{errors.countryCode.message}</p>
            )}
          </div>

          {/* Phone input */}
          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <div className="flex gap-2">
              <Controller
                name="countryCode"
                control={control}
                render={({ field }) => (
                  <div className="flex items-center px-3 py-2 border border-input bg-background rounded-md text-sm">
                    {field.value}
                  </div>
                )}
              />
              <Controller
                name="phone"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="phone"
                    type="tel"
                    placeholder="1234567890"
                    className="flex-1"
                  />
                )}
              />
            </div>
            {errors.phone && (
              <p className="text-sm text-destructive">{errors.phone.message}</p>
            )}
          </div>

          {/* Submit button */}
          <Button
            type="submit"
            className="w-full"
            disabled={!isValid || isSendingOTP || isLoadingCountries}
          >
            {isSendingOTP ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Sending OTP...
              </>
            ) : (
              "Send OTP"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
