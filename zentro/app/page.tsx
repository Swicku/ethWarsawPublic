import {Button} from "@/components/ui/Button";

export default function Home() {
    return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center space-y-8 max-w-4xl mx-auto p-6">
                <h1 className="text-4xl font-bold mb-8">Welcome</h1>
                <Button variant="default">Click me</Button>
            </div>
        </div>
    );
}
