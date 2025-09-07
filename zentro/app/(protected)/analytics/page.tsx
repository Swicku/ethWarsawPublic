'use client'

import { Button } from "@/components/ui/Button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card"

const pricingPlans = [
  {
    name: "Basic",
    price: "$0",
    period: "month",
    description: "Perfect for getting started with tokenized stocks analytics",
    features: [
      "Access to portfolio overview",
      "Community support",
      "Basic performance tracking",
      "Comparison with major indices",
      "Email support"
    ],
    buttonText: "Get Started",
    buttonVariant: "outline" as const,
    popular: false
  },
  {
    name: "Advanced",
    price: "$9",
    period: "month (Most Popular)",
    description: "Best for active investors looking for deeper insights",
    features: [
      "Everything in Basic",
      "Priority support",
      "Advanced on-chain analytics",
      "Yield opportunities explorer",
      "Historical performance & custom alerts",
      "API access for integrations"
    ],
    buttonText: "Choose Advanced",
    buttonVariant: "default" as const,
    popular: true
  },
  {
    name: "Enterprise",
    price: "$19",
    period: "month",
    description: "For institutions and advanced investors with custom needs",
    features: [
      "Everything in Advanced",
      "Dedicated support",
      "Custom dashboards & reporting",
      "Advanced risk analytics",
      "SLA guarantee",
      "Custom training & workshops",
      "White-label options"
    ],
    buttonText: "Contact Sales",
    buttonVariant: "outline" as const,
    popular: false
  }
]

export default function AnalyticsPage() {
  return (
    <div className="container mx-auto py-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Choose Your Plan</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Select the perfect plan for your needs. All plans include our core features with varying levels of support and advanced capabilities.
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-12 max-w-7xl mx-auto">
        {pricingPlans.map((plan) => (
          <Card 
            key={plan.name} 
            className={`relative h-full flex flex-col ${
              plan.popular 
                ? 'border-primary shadow-lg scale-105 z-10' 
                : 'border-border'
            }`}
          >
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <div className="bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-medium">
                  Most Popular
                </div>
              </div>
            )}
            
            <CardHeader className="text-center pb-10">
              <CardTitle className="text-2xl font-bold">{plan.name}</CardTitle>
              <CardDescription className="text-base">
                {plan.description}
              </CardDescription>
              <div className="mt-4">
                <div className="flex items-baseline justify-center">
                  <span className="text-5xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground ml-2">/{plan.period}</span>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="flex-grow">
              <ul className="space-y-5">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start">
                    <div className="flex-shrink-0 w-5 h-5 mt-0.5 mr-3">
                      <svg 
                        className="w-5 h-5 text-green-500" 
                        fill="currentColor" 
                        viewBox="0 0 20 20"
                      >
                        <path 
                          fillRule="evenodd" 
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" 
                          clipRule="evenodd" 
                        />
                      </svg>
                    </div>
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            
            <CardFooter className="pt-10">
              <Button 
                variant={plan.buttonVariant}
                className="w-full"
                size="lg"
              >
                {plan.buttonText}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
      
      <div className="text-center mt-12">
        <p className="text-muted-foreground">
          All plans include a 30-day money-back guarantee. 
          <br />
          Need a custom solution? <span className="text-primary hover:underline cursor-pointer">Contact us</span> for enterprise pricing.
        </p>
      </div>
    </div>
  )
}