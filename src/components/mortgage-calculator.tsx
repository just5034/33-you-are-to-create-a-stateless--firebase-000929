"use client";

import { useState, type FC, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Banknote, CalendarDays, Percent, Sparkles, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

import { getRecommendationAction } from "@/app/actions";

const formSchema = z.object({
  principal: z.coerce.number({invalid_type_error: "Please enter a number."}).positive({ message: "Principal must be positive." }),
  interestRate: z.coerce.number({invalid_type_error: "Please enter a number."}).positive({ message: "Interest rate must be positive." }),
  loanTerm: z.coerce.number({invalid_type_error: "Please enter a number."}).int().positive({ message: "Loan term must be a positive number of years." }),
});

type FormValues = z.infer<typeof formSchema>;

const RecommendationDisplay: FC<{ text: string }> = ({ text }) => {
  const paragraphs = text.split('\n').filter(p => p.trim() !== '');
  return (
    <div className="space-y-4 text-sm text-card-foreground/90">
      {paragraphs.map((paragraph, pIndex) => {
        const parts = paragraph.split(/(\[[^\]]+\]\([^)]+\))/g);
        return (
          <p key={pIndex}>
            {parts.map((part, i) => {
              const match = part.match(/\[([^\]]+)\]\(([^)]+)\)/);
              if (match) {
                const [, linkText, url] = match;
                return (
                  <a
                    key={i}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-primary underline-offset-4 hover:underline"
                  >
                    {linkText}
                  </a>
                );
              }
              return part;
            })}
          </p>
        );
      })}
    </div>
  );
};


export function MortgageCalculator() {
  const [monthlyPayment, setMonthlyPayment] = useState<number | null>(null);
  const [recommendation, setRecommendation] = useState<string | null>(null);
  const [isAiLoading, startAiTransition] = useTransition();
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      principal: 300000,
      interestRate: 6.5,
      loanTerm: 30,
    },
  });

  function calculateMonthlyPayment({ principal, interestRate, loanTerm }: FormValues): number {
    const monthlyInterestRate = interestRate / 100 / 12;
    const numberOfPayments = loanTerm * 12;

    if (monthlyInterestRate === 0) {
      return principal / numberOfPayments;
    }

    const power = Math.pow(1 + monthlyInterestRate, numberOfPayments);
    return principal * (monthlyInterestRate * power) / (power - 1);
  }

  async function onSubmit(values: FormValues) {
    const payment = calculateMonthlyPayment(values);
    setMonthlyPayment(payment);

    startAiTransition(async () => {
      setRecommendation(null);
      const result = await getRecommendationAction({ ...values, monthlyPayment: payment });
      if (result.success) {
        setRecommendation(result.recommendation);
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: result.error,
        });
      }
    });
  }

  return (
    <Card className="w-full max-w-2xl shadow-2xl">
      <CardHeader>
        <CardTitle className="font-headline text-3xl">MortgageCalc Now</CardTitle>
        <CardDescription>
          A simple, stateless mortgage calculator to quickly estimate your monthly payments.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <FormField
                control={form.control}
                name="principal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Principal Amount</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Banknote className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                        <Input type="number" placeholder="e.g., 300000" {...field} className="pl-10" />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="interestRate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Interest Rate</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Percent className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                        <Input type="number" step="0.01" placeholder="e.g., 6.5" {...field} className="pl-10" />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="loanTerm"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Loan Term (Years)</FormLabel>
                    <FormControl>
                      <div className="relative">
                         <CalendarDays className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                        <Input type="number" placeholder="e.g., 30" {...field} className="pl-10" />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <Button type="submit" className="w-full" disabled={isAiLoading}>
              {isAiLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Calculating...
                </>
              ) : (
                'Calculate & Get Tips'
              )}
            </Button>
          </form>
        </Form>
        
        {monthlyPayment !== null && (
          <div className="mt-8 w-full animate-in fade-in-50 duration-500">
            <Separator className="my-6" />
            <div className="space-y-8">
              <div>
                <h3 className="text-center text-lg font-medium text-muted-foreground">
                  Your Estimated Monthly Payment
                </h3>
                <p className="text-center text-5xl font-bold text-primary">
                  {new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: "USD",
                  }).format(monthlyPayment)}
                </p>
              </div>

              <div>
                <div className="flex items-center justify-center gap-2 mb-4">
                  <Sparkles className="h-6 w-6 text-accent" />
                  <h3 className="text-center text-xl font-semibold text-foreground">
                    AI-Powered Financial Tips
                  </h3>
                </div>
                {isAiLoading ? (
                  <div className="space-y-3">
                    <Skeleton className="h-5 w-4/5 rounded-full" />
                    <Skeleton className="h-5 w-full rounded-full" />
                    <Skeleton className="h-5 w-3/4 rounded-full" />
                  </div>
                ) : (
                  recommendation && <RecommendationDisplay text={recommendation} />
                )}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
