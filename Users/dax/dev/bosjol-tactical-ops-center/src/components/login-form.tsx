
"use client";

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { LogIn, Loader2 } from 'lucide-react';
import type { Player } from '@/lib/types';


const formSchema = z.object({
  username: z.string().min(1, { message: "Codename is required." }),
  password: z.string().min(1, { message: "PIN is required." }),
});

export function LoginForm({ players }: { players: Player[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = React.useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);

    // Simulate API call and validation
    setTimeout(() => {
      sessionStorage.removeItem('isSuperAdmin');
      const player = players.find(p => p && p.codename && p.codename.toLowerCase() === values.username.toLowerCase());
      const isSuperAdminUser = player && player.id === 'superadmin_bosjol';

      if (player && player.pin === values.password) {
        
        sessionStorage.setItem('loggedInPlayerId', player.id);
        
        if (isSuperAdminUser) {
          sessionStorage.setItem('isSuperAdmin', 'true');
        }
        
        // Centralize admin check on the 'role' property.
        if (player.role === 'admin') {
          router.push('/admin');
        } else {
          router.push('/dashboard');
        }

      } else {
        toast({
          variant: "destructive",
          title: "Authentication Failed",
          description: "Invalid codename or PIN.",
        });
      }
      
      setIsLoading(false);
    }, 1000);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="username"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Codename</FormLabel>
              <FormControl>
                <Input placeholder="Enter your codename" {...field} disabled={isLoading} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>PIN / Password</FormLabel>
              <FormControl>
                <Input type="password" placeholder="••••" {...field} disabled={isLoading} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full font-headline text-lg" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Authenticating...
            </>
          ) : (
            <>
              <LogIn className="mr-2 h-5 w-5" />
              Access Terminal
            </>
          )}
        </Button>
      </form>
    </Form>
  );
}
