import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/Card";
import {PieChart} from "@/components/ui/PieChart";
import {UserData} from "@/lib/auth/client/components";
import {ChartConfig} from "@/components/ui/Chart";

const chartData = [
    {name: "chrome", value: 275, fill: "var(--color-chrome)"},
    {name: "safari", value: 200, fill: "var(--color-safari)"},
    {name: "firefox", value: 187, fill: "var(--color-firefox)"},
    {name: "edge", value: 173, fill: "var(--color-edge)"},
    {name: "other", value: 90, fill: "var(--color-other)"},
];

const chartConfig = {
    chrome: {
        label: "Chrome",
        color: "hsl(220, 70%, 50%)",
    },
    safari: {
        label: "Safari",
        color: "hsl(160, 60%, 45%)",
    },
    firefox: {
        label: "Firefox",
        color: "hsl(25, 95%, 53%)",
    },
    edge: {
        label: "Edge",
        color: "hsl(200, 80%, 50%)",
    },
    other: {
        label: "Other",
        color: "hsl(280, 65%, 60%)",
    },
} satisfies ChartConfig;

export default function PortfolioPage() {
    return (
        <div>
            <Card className="mx-auto max-w-md">
                <CardHeader>
                    <CardTitle>Browser Usage Statistics</CardTitle>
                    <CardDescription>Sample donut chart showing browser market share</CardDescription>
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

            <UserData/>
        </div>
    );
}