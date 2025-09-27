"use client"
import { Button } from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"

import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { z } from "zod"
import Link from "next/link"
import React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { registerUser } from "@/actions/users"

const registerFormSchema = z.object({
    username: z.string().min(2),
    email: z.string().min(5),
    password: z.string().min(6),

})

function RegisterForm() {

    const [loading, setLoading] = React.useState(false);
    const form = useForm<z.infer<typeof registerFormSchema>>({
        resolver: zodResolver(registerFormSchema),
        defaultValues: {
            username: "",
            email: "",
            password: "",
        }

    })

    async function onSubmit(values: z.infer<typeof registerFormSchema>) {
       try{
        setLoading(true);
        const response = await registerUser(values)
        if(!response.success){
            throw new Error(response.message);
        }
        toast.success(response.message);
       form.reset();
       }catch (error:any){
        toast.error(error.message)
       }finally{
        setLoading(false);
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
                                    <h1 className="text-2xl font-bold">Welcome</h1>
                                    <p className="text-muted-foreground text-balance">
                                        Register
                                    </p>
                                </div>


                                <div className="grid gap-3">
                                    <FormField
                                        control={form.control}
                                        name="username"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Username</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="Masukan Username" {...field} />
                                                </FormControl>

                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                                <div className="grid gap-3">
                                    <FormField
                                        control={form.control}
                                        name="email"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Email</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="Masukan Email" type="email" {...field} />
                                                </FormControl>

                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                                <div className="grid gap-3">
                                    <FormField
                                        control={form.control}
                                        name="password"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Password</FormLabel>
                                                <FormControl>
                                                    <Input type="password" placeholder="Masukan Password" {...field} />
                                                </FormControl>

                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                                <Button type="submit" className="w-full" disabled={loading}
                                >
                                    Register
                                </Button>

                                <div className="text-center text-sm">
                                    Already have an account?{" "}
                                    <Link href={"/login"} className="underline underline-offset-4">
                                        Sign In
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
            <div className="text-muted-foreground *:[a]:hover:text-primary text-center text-xs text-balance *:[a]:underline *:[a]:underline-offset-4">
                By clicking continue, you agree to our <a href="#">Terms of Service</a>{" "}
                and <a href="#">Privacy Policy</a>.
            </div>
        </div>
    );
}export default RegisterForm;

