import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/Card";
import {PieChart} from "@/components/ui/PieChart";
import {TokenList} from "@/components/TokenList";
import {ChartConfig} from "@/components/ui/Chart";

const chartData = [
    {name: "BNVDA", value: 275, fill: "var(--color-bnvda)"},
    {name: "BTSLA", value: 200, fill: "var(--color-btsla)"},
    {name: "BMSTR", value: 187, fill: "var(--color-bmstr)"},
    {name: "BCOIN", value: 173, fill: "var(--color-bcoin)"},
    {name: "BCSPX", value: 90, fill: "var(--color-bcspx)"},
    {name: "BMSFT", value: 275, fill: "var(--color-bmsft)"},
    {name: "BGOOGL", value: 275, fill: "var(--color-bgoogl)"},
    {name: "BGME", value: 275, fill: "var(--color-bgme)"},
];

const chartConfig = {
    bnvda: {
        label: "NVIDIA",
        color: "hsl(118, 69%, 50%)",
    },
    btsla: {
        label: "Tesla",
        color: "hsl(0, 84%, 60%)",
    },
    bmstr: {
        label: "MicroStrategy",
        color: "hsl(39, 85%, 59%)",
    },
    bcoin: {
        label: "Coinbase",
        color: "hsl(217, 91%, 60%)",
    },
    bcspx: {
        label: "S&P 500",
        color: "hsl(262, 83%, 58%)",
    },
    bmsft: {
        label: "Microsoft",
        color: "hsl(200, 98%, 39%)",
    },
    bgoogl: {
        label: "Google",
        color: "hsl(4, 90%, 58%)",
    },
    bgme: {
        label: "GameStop",
        color: "hsl(342, 75%, 48%)",
    },
} satisfies ChartConfig;

export default function PortfolioPage() {
    return (
        <div>
            <Card className="mx-auto max-w-md">
                <CardHeader>
                    <CardTitle>Portfolio Allocation</CardTitle>
                    <CardDescription>Investment distribution across different assets</CardDescription>
                </CardHeader>
                <CardContent>
                    <PieChart
                        data={chartData}
                        config={chartConfig}
                        size="default"
                        showLegend={true}
                    />
                </CardContent>
            </Card>

            <div className="mt-8">
                <TokenList />
            </div>
        </div>
    );
}