'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

const storeSettingsSchema = z.object({
  storeName: z.string().min(2, {
    message: 'Store name must be at least 2 characters.',
  }),
  contactEmail: z.string().email({
    message: 'Please enter a valid email address.',
  }),
  storeDescription: z.string().max(250).optional(),
});

type StoreSettingsFormValues = z.infer<typeof storeSettingsSchema>;

const defaultValues: Partial<StoreSettingsFormValues> = {
    storeName: "Farm Supplies Ltd.",
    contactEmail: "contact@farmsupplies.com",
    storeDescription: "Your one-stop shop for high-quality farming inputs and equipment."
};

export default function VendorSettingsPage() {
  const { toast } = useToast();
  const form = useForm<StoreSettingsFormValues>({
    resolver: zodResolver(storeSettingsSchema),
    defaultValues,
    mode: 'onChange',
  });

  function onSubmit(data: StoreSettingsFormValues) {
    toast({
      title: 'Settings Saved',
      description: 'Your store information has been successfully updated.',
    });
    console.log(data);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Store Settings</CardTitle>
        <CardDescription>
          Manage your store's public information.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="storeName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Store Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Your Store Name" {...field} />
                  </FormControl>
                  <FormDescription>
                    This is the name that will be displayed to customers in the marketplace.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="contactEmail"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contact Email</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., vendor@example.com" {...field} />
                  </FormControl>
                  <FormDescription>
                    The email address customers can use to contact you.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="storeDescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Store Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Tell customers a little bit about your store..."
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                   <FormDescription>
                    A short and friendly description of your store and the products you sell.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit">Save Changes</Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
