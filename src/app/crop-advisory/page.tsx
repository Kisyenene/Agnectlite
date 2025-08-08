'use client';

import { useState } from 'react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Mic, Bot, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getCropAdvice } from '@/app/actions';
import type { GenerateCropAdviceOutput } from '@/ai/flows/generate-crop-advice';

const growthStages = [
  'Planting',
  'Germination',
  'Vegetative',
  'Flowering',
  'Fruiting',
  'Harvesting',
  'Post-Harvest',
];

const soilTypes = ['Clay', 'Sandy', 'Loam', 'Silt', 'Peat', 'Chalky'];
const weatherConditions = ['Sunny', 'Cloudy', 'Rainy', 'Windy', 'Dry', 'Humid'];

export default function CropAdvisoryPage() {
  const [cropName, setCropName] = useState('');
  const [growthStage, setGrowthStage] = useState('');
  const [soilType, setSoilType] = useState('');
  const [weather, setWeather] = useState('');
  const [query, setQuery] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [advice, setAdvice] = useState('');
  const { toast } = useToast();

  const handleGetAdvice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cropName || !growthStage || !query || !soilType || !weather) {
      toast({
        variant: 'destructive',
        title: 'Missing Information',
        description: 'Please fill out all fields to get advice.',
      });
      return;
    }

    setIsLoading(true);
    setAdvice('');
    
    const result = await getCropAdvice(cropName, growthStage, soilType, weather, query);

    if (result.error || !result.data) {
       toast({
        variant: 'destructive',
        title: 'Error Getting Advice',
        description: result.error || 'An unknown error occurred.',
      });
    } else {
        const data = result.data as GenerateCropAdviceOutput;
        setAdvice(data.advice);
    }
    
    setIsLoading(false);
  };
  
  const handleToggleRecording = () => {
    setIsRecording(prev => !prev);
    toast({
      title: isRecording ? 'Recording Stopped' : 'Recording Started',
      description: 'Voice input is not yet implemented.',
    });
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow container mx-auto py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-3xl">
                Crop Management Advisory
              </CardTitle>
              <CardDescription>
                Get expert advice for your crops. Fill in the details below.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleGetAdvice} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="crop-name">Crop Name</Label>
                    <Input
                      id="crop-name"
                      placeholder="e.g., Maize, Beans"
                      value={cropName}
                      onChange={(e) => setCropName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="growth-stage">Growth Stage</Label>
                     <Select value={growthStage} onValueChange={setGrowthStage}>
                      <SelectTrigger id="growth-stage">
                        <SelectValue placeholder="Select a growth stage" />
                      </SelectTrigger>
                      <SelectContent>
                        {growthStages.map((stage) => (
                          <SelectItem key={stage} value={stage}>
                            {stage}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                   <div className="space-y-2">
                    <Label htmlFor="soil-type">Soil Type</Label>
                     <Select value={soilType} onValueChange={setSoilType}>
                      <SelectTrigger id="soil-type">
                        <SelectValue placeholder="Select soil type" />
                      </SelectTrigger>
                      <SelectContent>
                        {soilTypes.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="weather">Current Weather</Label>
                     <Select value={weather} onValueChange={setWeather}>
                      <SelectTrigger id="weather">
                        <SelectValue placeholder="Select weather" />
                      </SelectTrigger>
                      <SelectContent>
                        {weatherConditions.map((condition) => (
                          <SelectItem key={condition} value={condition}>
                            {condition}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                 <div className="space-y-2">
                   <Label htmlFor="query">Describe your issue (or record audio)</Label>
                    <div className="flex items-center gap-2">
                       <Textarea 
                          id="query" 
                          placeholder="Describe the problem you are facing..." 
                          className="flex-grow"
                          value={query}
                          onChange={(e) => setQuery(e.target.value)}
                        />
                       <Button type="button" variant={isRecording ? 'destructive' : 'outline'} size="icon" onClick={handleToggleRecording}>
                         <Mic className="h-5 w-5" />
                       </Button>
                    </div>
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Getting Advice...
                    </>
                  ) : (
                    'Get Advice'
                  )}
                </Button>
              </form>
              
              {advice && (
                <div className="mt-8 pt-6 border-t">
                    <h3 className="text-xl font-semibold flex items-center gap-2 mb-4">
                        <Bot className="w-6 h-6 text-primary"/>
                        Recommendation
                    </h3>
                    <div className="prose prose-sm max-w-none text-card-foreground bg-muted/50 p-4 rounded-md">
                        {advice}
                    </div>
                </div>
              )}

            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
