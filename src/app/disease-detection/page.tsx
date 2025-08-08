import { DiseaseDetector } from '@/components/DiseaseDetector';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export default function DiseaseDetectionPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <DiseaseDetector />
      </main>
      <Footer />
    </div>
  );
}
