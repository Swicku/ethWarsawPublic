'use client';

import {Button} from '@/components/ui/Button';
import {Marquee, MarqueeContent, MarqueeFade, MarqueeItem} from '@/components/ui/Marquee';
import {NorthernLights} from '@/components/ui/NorthernLights';
import {NETWORK_TOKENS} from '@/lib/common/shared/constants/tokens';
import {ArrowRight, TrendingUp, Shield, Zap} from 'lucide-react';

const tokens = NETWORK_TOKENS[11155111] || [];

export const Hero = () => {
    return (
        <div className="relative overflow-hidden">
            <div className="relative">
                <NorthernLights
                    className="absolute inset-0 z-0"
                    colorStops={[
                        [0.2, 0.8, 0.4],
                        [0.4, 0.6, 0.9],
                        [0.8, 0.3, 0.9]
                    ]}
                    amplitude={0.8}
                    blend={0.6}
                    enableAnimation={true}
                />

                <div className="relative pt-24 pb-12 sm:pt-32 sm:pb-16 lg:px-8">
                    <div className="mx-auto max-w-4xl text-center px-6">
                        <div className="mb-8">
                            <div
                                className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary ring-1 ring-inset ring-primary/20 mb-6">
                                <TrendingUp className="mr-1.5 h-4 w-4"/>
                                Trade the Future of Finance
                            </div>

                            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-6xl lg:text-7xl">
                                Tokenized Stocks
                                <span className="text-primary"> Made Simple</span>
                            </h1>

                            <p className="mt-6 text-lg leading-8 text-muted-foreground max-w-2xl mx-auto">
                                Access fractional ownership of top companies through blockchain technology.
                                Trade tokenized stocks of NVIDIA, Tesla, Microsoft, and more with unprecedented
                                flexibility.
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
                            <Button size="lg" className="group">
                                Start Trading
                                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1"/>
                            </Button>
                            <Button variant="outline" size="lg">
                                Learn More
                            </Button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-16 text-left">
                            <div className="flex items-start space-x-3">
                                <div className="flex-shrink-0">
                                    <Shield className="h-6 w-6 text-primary"/>
                                </div>
                                <div>
                                    <h3 className="font-semibold text-foreground">Secure Trading</h3>
                                    <p className="text-sm text-muted-foreground">Blockchain-backed security for all
                                        transactions</p>
                                </div>
                            </div>

                            <div className="flex items-start space-x-3">
                                <div className="flex-shrink-0">
                                    <Zap className="h-6 w-6 text-primary"/>
                                </div>
                                <div>
                                    <h3 className="font-semibold text-foreground">Instant Settlement</h3>
                                    <p className="text-sm text-muted-foreground">Trade 24/7 with immediate
                                        settlement</p>
                                </div>
                            </div>

                            <div className="flex items-start space-x-3">
                                <div className="flex-shrink-0">
                                    <TrendingUp className="h-6 w-6 text-primary"/>
                                </div>
                                <div>
                                    <h3 className="font-semibold text-foreground">Fractional Ownership</h3>
                                    <p className="text-sm text-muted-foreground">Own portions of high-value stocks</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="relative container mx-auto p-4">
                <div className="mb-8 text-center">
                    <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                        Trade Leading Companies
                    </p>
                </div>

                <Marquee className="py-4">
                    <MarqueeFade side="left"/>
                    <MarqueeFade side="right"/>
                    <MarqueeContent speed={50}>
                        {tokens.map((token, index) => (
                            <MarqueeItem key={`${token.symbol}-${index}`} className="mx-8">
                                <div
                                    className="flex flex-col items-center space-y-2 p-4 rounded-lg bg-card/50 backdrop-blur-sm border border-border/50 hover:bg-card/80 transition-colors">
                                    <div
                                        className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center overflow-hidden">
                                        {token.logo ? (
                                            <img 
                                                src={token.logo} 
                                                alt={token.name} 
                                                className="w-10 h-10 object-contain"
                                            />
                                        ) : (
                                            <span className="text-sm font-bold text-primary">
                                                {token.symbol.replace('B', '')}
                                            </span>
                                        )}
                                    </div>
                                    <div className="text-center">
                                        <p className="text-xs font-medium text-foreground">{token.name}</p>
                                        <p className="text-xs text-muted-foreground">{token.symbol}</p>
                                    </div>
                                </div>
                            </MarqueeItem>
                        ))}
                    </MarqueeContent>
                </Marquee>
            </div>
        </div>
    );
};