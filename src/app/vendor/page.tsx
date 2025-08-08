'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { DollarSign, Package, ShoppingCart } from 'lucide-react';

const summaryCards = [
  {
    title: 'Total Revenue',
    value: 'UGX 1,250,000',
    icon: DollarSign,
  },
  {
    title: 'Total Orders',
    value: '150',
    icon: ShoppingCart,
  },
  {
    title: 'Active Products',
    value: '32',
    icon: Package,
  },
];

const recentOrders = [
  {
    id: 'ORD001',
    customer: 'Jane Doe',
    date: '2024-05-20',
    amount: 'UGX 45,000',
    status: 'Shipped',
  },
  {
    id: 'ORD002',
    customer: 'John Smith',
    date: '2024-05-19',
    amount: 'UGX 120,000',
    status: 'Processing',
  },
    {
    id: 'ORD003',
    customer: 'Alice Williams',
    date: '2024-05-18',
    amount: 'UGX 80,000',
    status: 'Delivered',
  },
];

export default function VendorDashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Welcome, Farm Supplies Ltd.!</h1>
        <p className="text-muted-foreground">
          Here's a summary of your store's performance.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {summaryCards.map((item) => (
          <Card key={item.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {item.title}
              </CardTitle>
              <item.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{item.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
          <CardDescription>
            A list of the most recent orders from your customers.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentOrders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">{order.id}</TableCell>
                  <TableCell>{order.customer}</TableCell>
                  <TableCell>{order.date}</TableCell>
                  <TableCell>{order.amount}</TableCell>
                  <TableCell>
                    <Badge variant={order.status === 'Delivered' ? 'default' : 'secondary'}>
                      {order.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
