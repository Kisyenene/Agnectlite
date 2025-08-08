import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function TermsOfServicePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow container mx-auto py-8 px-4">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline text-3xl">Terms of Service</CardTitle>
          </CardHeader>
          <CardContent className="prose max-w-none dark:prose-invert">
            <p>
              By using Agnect, you agree to our terms. You are responsible for your account and content. Agnect is a platform provider and not a party to transactions. Advisory services are for informational purposes only. Terms may be updated with notice.
            </p>
            <p>
              This is a summary. For full details, please contact our support team. The full terms of service document would be available in a production application.
            </p>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
