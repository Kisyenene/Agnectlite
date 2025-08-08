import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AboutUsPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow container mx-auto py-8 px-4">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline text-3xl">About Us</CardTitle>
          </CardHeader>
          <CardContent className="prose max-w-none dark:prose-invert">
            <p>
              Agnect is a revolutionary mobile platform designed to empower farmers with the technology and connections they need to thrive. Born from a vision to bridge the gap between traditional agriculture and modern technology, our app provides AI-powered crop disease detection, real-time market price information, live weather forecasts, and a robust marketplace. We are dedicated to supporting farmers, including those with low literacy, by offering an intuitive, voice-assisted interface. Our mission is to enhance productivity, increase profitability, and build a sustainable agricultural future for communities in Uganda and beyond. Be part of the change
            </p>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
