import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, Phone, MapPin } from 'lucide-react';

const contactMethods = [
  {
    type: 'Email',
    details: 'kisyenenej@gmail.com',
    icon: Mail,
  },
  {
    type: 'Phone',
    details: 'Support Hotline (9am - 5pm EAT): +256 774233552',
    icon: Phone,
  },
  {
    type: 'Address',
    details: 'Agnect Technologies Ltd., Kyakabadiima subcounty, Kagadi district',
    icon: MapPin,
  },
];

export default function ContactUsPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow container mx-auto py-8 px-4">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline text-3xl">Contact Us</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-6">
              {contactMethods.map((method) => (
                <li key={method.type} className="flex items-start gap-4">
                  <method.icon className="w-6 h-6 text-primary mt-1" />
                  <div>
                    <h3 className="font-semibold">{method.type}</h3>
                    <p className="text-muted-foreground">{method.details}</p>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
