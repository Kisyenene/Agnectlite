import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function PrivacyPolicyPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow container mx-auto py-8 px-4">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline text-3xl">Privacy Policy</CardTitle>
          </CardHeader>
          <CardContent className="prose max-w-none dark:prose-invert">
            <p>
              We collect user-provided, automatic, and third-party data to operate and improve the service. Specific data like images, location, and microphone access are required for core features. We do not sell your data but may share it with service partners to facilitate functionality.
            </p>
             <p>
              This is a summary. For full details, please contact our support team. The full privacy policy document would be available in a production application.
            </p>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
