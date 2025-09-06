import {Button} from "@/components/ui/Button";
import {UserData} from "@/lib/auth/client/components";

export default function Home() {
    return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
                <h1 className="text-4xl font-bold mb-8">Welcome</h1>
                <Button variant="default">Click me</Button>

                <UserData/>
            </div>
        </div>
    );
}
