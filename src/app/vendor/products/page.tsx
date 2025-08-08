'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, PlusCircle } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';

const initialProducts = [
  {
    name: 'Premium Maize Seeds',
    sku: 'SKU-MS-001',
    stock: 120,
    price: 'UGX 25,000',
    status: 'Active',
    imageUrl: 'https://placehold.co/64x64',
    hint: 'maize seeds'
  },
  {
    name: 'Organic Fertilizer (50kg)',
    sku: 'SKU-OF-001',
    stock: 50,
    price: 'UGX 80,000',
    status: 'Active',
    imageUrl: 'https://placehold.co/64x64',
    hint: 'fertilizer bag'
  },
  {
    name: 'Handheld Sprayer',
    sku: 'SKU-HS-001',
    stock: 0,
    price: 'UGX 120,000',
    status: 'Draft',
    imageUrl: 'https://placehold.co/64x64',
    hint: 'handheld sprayer'
  },
];

export default function VendorProductsPage() {
  const [products, setProducts] = useState(initialProducts);
  const { toast } = useToast();

  const handleDeleteProduct = (sku: string) => {
    setProducts(products.filter((product) => product.sku !== sku));
    toast({
      title: 'Product Deleted',
      description: `The product with SKU ${sku} has been deleted.`,
    });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Product Management</CardTitle>
          <CardDescription>
            Add, edit, and manage your product listings.
          </CardDescription>
        </div>
        <Button size="sm" asChild>
          <Link href="/vendor/products/new">
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Product
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="hidden w-[100px] sm:table-cell">
                <span className="sr-only">Image</span>
              </TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => (
              <TableRow key={product.sku}>
                 <TableCell className="hidden sm:table-cell">
                  <Image
                    alt="Product image"
                    className="aspect-square rounded-md object-cover"
                    height="64"
                    width="64"
                    sizes="64px"
                    src={product.imageUrl}
                    data-ai-hint={product.hint}
                  />
                </TableCell>
                <TableCell className="font-medium">{product.name}</TableCell>
                <TableCell>
                  <Badge variant={product.status === 'Active' ? 'outline' : 'secondary'}>{product.status}</Badge>
                </TableCell>
                 <TableCell>{product.price}</TableCell>
                <TableCell>{product.stock > 0 ? product.stock : 'Out of Stock'}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button aria-haspopup="true" size="icon" variant="ghost">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Toggle menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem>Edit</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleDeleteProduct(product.sku)} className="text-red-600">
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
