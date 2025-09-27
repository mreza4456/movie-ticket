"use client"

import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"

import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { z } from "zod"
import Link from "next/link"
import React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { loginUser } from "@/actions/users"
import Cookies from "js-cookie"
import { useRouter } from "next/navigation"
import { useUserStore } from "@/app/store/user-store"

const loginFormSchema = z.object({
  email: z.string().email("Email tidak valid").min(5, "Minimal 5 karakter"),
  password: z.string().min(6, "Minimal 6 karakter"),
})

function LoginForm() {
  const [loading, setLoading] = React.useState(false)
  const router = useRouter();
  const { setUser } = useUserStore()  // ambil setUser dari zustand


  const form = useForm<z.infer<typeof loginFormSchema>>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  })
async function onSubmit(values: z.infer<typeof loginFormSchema>) {
  try {
    setLoading(true)
    const response = await loginUser(values as any)

    if (!response.success) {
      throw new Error(response.message)
    }

    // simpan user ke store
    if (response.user) {
      setUser({
        ...response.user,
        token: response.token,
      })
    }

    toast.success(response.message)

    // simpan token & role ke cookies (opsional karena setUser juga sudah simpan)
    if (response.token) {
      Cookies.set("jwt_token", response.token)
    }
    if (response.user?.role) {
      Cookies.set("user_role", response.user.role)
    }

    // redirect sesuai role
    if (response.user?.role === "admin") {
      router.push("/admin/dashboard")
    } else {
      router.push("/")
    }

    form.reset()
  } catch (error: any) {
    toast.error(error.message || "Login gagal")
  } finally {
    setLoading(false)
  }
}


  return (
    <div className="flex flex-col gap-6">
      <Card className="overflow-hidden p-0 border-0 w-full">
        <CardContent className="grid p-0 md:grid-cols-2">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="p-6 md:p-8">
              <div className="flex flex-col gap-6">
                <div className="flex flex-col items-center text-center">
                  <h1 className="text-2xl font-bold">Welcome back</h1>
                  <p className="text-muted-foreground text-balance">
                    Login to your account
                  </p>
                </div>

                {/* Email */}
                <div className="grid gap-3">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Masukan Email"
                            type="email"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Password */}
                <div className="grid gap-3 mt-5">
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                          <Input
                            type="password"
                            placeholder="Masukan Password"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <Button type="submit" className="w-full mt-15" disabled={loading}>
                  {loading ? "Logging in..." : "Log In"}
                </Button>

                <div className="text-center text-sm">
                  Don’t have an account?{" "}
                  <Link
                    href={"/register"}
                    className="underline underline-offset-4"
                  >
                    Sign Up
                  </Link>
                </div>
              </div>
            </form>
          </Form>

          <div className="bg-muted relative hidden md:block">
            <img
              src="/movie2.jpg"
              alt="Image"
              className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
            />
          </div>
        </CardContent>
      </Card>

      <div className="text-muted-foreground text-center text-xs text-balance *:[a]:underline *:[a]:underline-offset-4 *:[a]:hover:text-primary">
        By clicking continue, you agree to our{" "}
        <a href="#">Terms of Service</a> and{" "}
        <a href="#">Privacy Policy</a>.
      </div>
    </div>
  )
}

export default LoginForm
