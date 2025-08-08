import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowUpRight } from 'lucide-react';

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Manage users, vendors, and platform settings.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Welcome, Admin!</CardTitle>
          <CardDescription>
            Manage users, vendors, and Add Products, Business, Land, and Houses. Use the navigation on the left to get started.
          </CardDescription>
        </CardHeader>
      </Card>
      
      <Card>
        <CardHeader>
           <CardTitle>Welcome to your AdMob Growth Hub!</CardTitle>
           <CardDescription>
             Check out customized optimization suggestions to boost your revenue with AdMob.
           </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="border bg-background/50 rounded-lg p-4 space-y-2">
                <p className="text-sm text-muted-foreground">You're currently signed in with <Badge variant="secondary">kisyenenej@gmail.com</Badge></p>
                <p className="text-sm text-muted-foreground">This email is associated with the AdMob account: <Badge variant="outline">pub-5104177926852289</Badge></p>
            </div>
             <Button variant="outline">
                Go to AdMob
                <ArrowUpRight className="ml-2 h-4 w-4" />
            </Button>
        </CardContent>
      </Card>

    </div>
  );
}
