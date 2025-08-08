
'use client';

import { useState, useEffect } from 'react';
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Vendor } from '@/lib/types';
import { collection, getDocs, doc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Skeleton } from '@/components/ui/skeleton';


export default function VendorsPage() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddVendorOpen, setIsAddVendorOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const fetchVendors = async () => {
      try {
        const vendorsCollection = collection(db, 'vendors');
        const vendorSnapshot = await getDocs(vendorsCollection);
        const vendorList = vendorSnapshot.docs.map(doc => ({ ...doc.data(), uid: doc.id } as Vendor));
        setVendors(vendorList);
      } catch (error) {
         console.error("Error fetching vendors:", error);
        toast({
          variant: 'destructive',
          title: 'Error fetching vendors',
          description: 'Could not load vendor data from the database.'
        });
      } finally {
        setIsLoading(false);
      }
    };
    fetchVendors();
  }, [toast]);


  const handleApproveVendor = async (uid: string) => {
    try {
        const vendorDoc = doc(db, 'vendors', uid);
        await updateDoc(vendorDoc, { status: 'Active' });
        setVendors(vendors.map(vendor => 
          vendor.uid === uid ? { ...vendor, status: 'Active' } : vendor
        ));
        toast({
          title: 'Vendor Approved',
          description: `Vendor has been approved.`,
        });
    } catch(error) {
        console.error("Error approving vendor:", error);
         toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Could not approve vendor.'
        });
    }
  };

  const handleDeleteVendor = (name: string) => {
    setVendors(vendors.filter(vendor => vendor.name !== name));
    toast({
      title: 'Vendor Deleted (Simulation)',
      description: `Vendor "${name}" has been deleted.`,
    });
  };
  
  const handleAddVendor = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const contact = formData.get('contact') as string;
    
     if (!name || !contact) {
      toast({
        variant: 'destructive',
        title: 'Missing fields',
        description: 'Please fill out all fields.',
      });
      return;
    }
    
    // In a real app, this should be tied to a user account that has the 'Vendor' role
    const uid = `simulated_${Date.now()}`;
    const newVendor: Omit<Vendor, 'uid'> = {
      name,
      contact,
      status: 'Pending',
      joined: serverTimestamp() as any,
    };

    try {
        await setDoc(doc(db, "vendors", uid), newVendor);
        const displayVendor = { ...newVendor, uid, joined: new Date() } as any;
        setVendors([displayVendor, ...vendors]);
        toast({
            title: 'Vendor Added',
            description: `Vendor "${name}" has been added and is pending approval.`,
        });
        setIsAddVendorOpen(false);
        e.currentTarget.reset();
    } catch (error) {
        console.error("Error adding vendor:", error);
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Could not add vendor.'
        });
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
         <div>
          <CardTitle>Vendor Management</CardTitle>
          <CardDescription>
            Approve and manage all vendors on the platform.
          </CardDescription>
        </div>
        <Dialog open={isAddVendorOpen} onOpenChange={setIsAddVendorOpen}>
          <DialogTrigger asChild>
             <Button size="sm">
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Vendor
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Vendor</DialogTitle>
              <DialogDescription>
                Fill in the details below to create a new vendor.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddVendor}>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">
                    Vendor Name
                  </Label>
                  <Input id="name" name="name" className="col-span-3" required />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="contact" className="text-right">
                    Contact Email
                  </Label>
                  <Input id="contact" name="contact" type="email" className="col-span-3" required />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">Save Vendor</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Vendor Name</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date Joined</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
             {isLoading ? (
                [...Array(3)].map((_, i) => (
                    <TableRow key={i}>
                        <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-16 rounded-full" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-8 w-8 rounded-full" /></TableCell>
                    </TableRow>
                ))
            ) : (
                vendors.map((vendor) => (
                <TableRow key={vendor.uid}>
                    <TableCell className="font-medium">{vendor.name}</TableCell>
                    <TableCell>{vendor.contact}</TableCell>
                    <TableCell>
                    <Badge
                        variant={vendor.status === 'Active' ? 'default' : 'outline'}
                    >
                        {vendor.status}
                    </Badge>
                    </TableCell>
                    <TableCell>{vendor.joined ? (vendor.joined as any).toDate().toLocaleDateString() : 'N/A'}</TableCell>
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
                        {vendor.status === 'Pending' && (
                            <DropdownMenuItem onClick={() => handleApproveVendor(vendor.uid)}>
                            Approve
                            </DropdownMenuItem>
                        )}
                        <DropdownMenuItem>Edit</DropdownMenuItem>
                        <DropdownMenuItem 
                            onClick={() => handleDeleteVendor(vendor.name)}
                            className="text-red-600"
                        >
                            Delete
                        </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    </TableCell>
                </TableRow>
                ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
