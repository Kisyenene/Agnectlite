'use client';
import { useState, useRef, useCallback, useEffect } from 'react';
import Image from 'next/image';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Upload,
  Loader2,
  AlertCircle,
  Stethoscope,
  Volume2,
  CheckCircle2,
  Leaf,
  Camera,
  RefreshCw,
  HelpCircle
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useSpeech } from '@/hooks/use-speech';
import type { Language } from '@/lib/types';
import { getTreatmentAdvice, diagnosePlantHealth } from '@/app/actions';
import type { DiagnosePlantOutput } from '@/ai/flows/diagnose-plant';
import { resizeImage } from '@/lib/utils';


type Step = 'upload' | 'analyzing' | 'result' | 'error';
type UploadMethod = 'file' | 'camera';
type FacingMode = 'user' | 'environment';
type AnalysisStage = 'diagnosis' | 'treatment';

export function DiseaseDetector() {
  const [step, setStep] = useState<Step>('upload');
  const [uploadMethod, setUploadMethod] = useState<UploadMethod>('file');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [diagnosis, setDiagnosis] = useState<DiagnosePlantOutput | null>(null);
  const [recommendations, setRecommendations] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [analysisStage, setAnalysisStage] = useState<AnalysisStage>('diagnosis');
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [facingMode, setFacingMode] = useState<FacingMode>('environment');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();
  const { speak, isSpeaking } = useSpeech();
  const lang: Language = 'en-US'; // Hardcoded for this component for simplicity

  useEffect(() => {
    let stream: MediaStream | null = null;
    const getCameraPermission = async () => {
       if (uploadMethod !== 'camera') {
         if (videoRef.current?.srcObject) {
            const currentStream = videoRef.current.srcObject as MediaStream;
            currentStream.getTracks().forEach(track => track.stop());
            videoRef.current.srcObject = null;
        }
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode } });
        setHasCameraPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions to use this feature.',
        });
      }
    };

    getCameraPermission();
    
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    }
  }, [uploadMethod, facingMode, toast]);

  const processAndAnalyzeImage = async (dataUri: string) => {
    try {
        const resizedDataUri = await resizeImage(dataUri);
        setImagePreview(resizedDataUri);
        handleAnalysis(resizedDataUri);
    } catch (e) {
        toast({
            title: 'Image Processing Failed',
            description: 'Could not resize the image. Please try a different one.',
            variant: 'destructive',
        });
        console.error(e);
        handleReset();
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast({
          title: 'Invalid File Type',
          description: 'Please upload an image file.',
          variant: 'destructive',
        });
        return;
      }
      processAndAnalyzeImage(URL.createObjectURL(file));
    }
  };

  const handleTakePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUri = canvas.toDataURL('image/jpeg');
        processAndAnalyzeImage(dataUri);
      }
    }
  };

  const handleSwitchCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  }

  const handleAnalysis = useCallback(
    async (dataUri: string) => {
      setStep('analyzing');
      setAnalysisStage('diagnosis');
      setError(null);
      setProgress(0);

      const interval = setInterval(() => {
        setProgress((prev) => (prev >= 45 ? 45 : prev + 5));
      }, 200);

      try {
        const diagnosisResult = await diagnosePlantHealth(dataUri);
        clearInterval(interval);
        setProgress(50);

        if (diagnosisResult.error || !diagnosisResult.data) {
          throw new Error(diagnosisResult.error || 'Failed to diagnose plant.');
        }

        const diagnosisData = diagnosisResult.data as DiagnosePlantOutput;
        setDiagnosis(diagnosisData);

        if (!diagnosisData.identification.isPlant) {
            setStep('result');
            speak("Analysis complete. The image does not appear to contain a plant. Please upload a picture of a plant.", lang);
            return;
        }

        speak(`Diagnosis complete. The plant is identified as ${diagnosisData.identification.commonName}. The diagnosis is: ${diagnosisData.diagnosis.diagnosis}. Now getting treatment advice.`, lang);

        if (diagnosisData.diagnosis.isHealthy) {
          setStep('result');
          return;
        }

        setAnalysisStage('treatment');
        const treatmentInterval = setInterval(() => {
          setProgress((prev) => (prev >= 95 ? 95 : prev + 5));
        }, 200);

        const treatmentResult = await getTreatmentAdvice(dataUri, diagnosisData.diagnosis.disease, 'Global');
        clearInterval(treatmentInterval);
        setProgress(100);

        if (treatmentResult.error || !treatmentResult.data) {
          throw new Error(treatmentResult.error || 'Failed to get recommendations.');
        }

        const treatmentData = treatmentResult.data as { treatmentRecommendations: string };
        setRecommendations(treatmentData.treatmentRecommendations);
        setStep('result');
        speak('Treatment advice is ready.', lang);

      } catch (e: unknown) {
        clearInterval(interval);
        const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
        setError(errorMessage);
        setStep('error');
        speak(`Sorry, there was an error. ${errorMessage}`, lang);
      }
    },
    [lang, speak]
  );

  const handleReset = () => {
    setStep('upload');
    setImagePreview(null);
    setDiagnosis(null);
    setRecommendations('');
    setError(null);
    setProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const renderContent = () => {
    switch (step) {
      case 'analyzing':
        return (
          <>
            <CardHeader className="items-center text-center">
              <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
              <CardTitle>Analyzing Plant...</CardTitle>
              <CardDescription>
                {analysisStage === 'diagnosis' ? 'Identifying the plant and any potential diseases...' : 'Generating detailed treatment recommendations...'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Progress value={progress} className="w-full" />
              <p className="text-center text-sm text-muted-foreground mt-2">{progress}%</p>
            </CardContent>
          </>
        );
      case 'result':
        if (diagnosis && !diagnosis.identification.isPlant) {
          return (
             <>
                <CardHeader>
                    <div className="flex items-center gap-3 mb-2">
                        <HelpCircle className="w-8 h-8 text-amber-500" />
                        <CardTitle>Not a Plant</CardTitle>
                    </div>
                </CardHeader>
                <CardContent>
                    <Alert>
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Unable to Identify Plant</AlertTitle>
                        <AlertDescription>
                           The uploaded image does not appear to be a plant. Please try again with a clear photo of a plant.
                        </AlertDescription>
                    </Alert>
                </CardContent>
                <CardFooter>
                    <Button onClick={handleReset} className="w-full">
                        Try Again
                    </Button>
                </CardFooter>
             </>
          )
        }
        return (
          <>
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <CheckCircle2 className="w-8 h-8 text-green-500" />
                <CardTitle>Analysis Complete</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold flex items-center gap-2 mb-2">
                  <Leaf className="w-5 h-5" /> Plant Identification
                </h3>
                <p className="text-lg font-bold text-primary">{diagnosis?.identification.commonName}</p>
                 <p className="text-sm text-muted-foreground">{diagnosis?.identification.latinName}</p>
              </div>
              <div>
                <h3 className="font-semibold flex items-center gap-2 mb-2">
                  <Stethoscope className="w-5 h-5" /> Diagnosis
                </h3>
                <p className={`text-lg font-bold ${diagnosis?.diagnosis.isHealthy ? 'text-green-600' : 'text-destructive'}`}>
                    {diagnosis?.diagnosis.isHealthy ? 'Healthy' : diagnosis?.diagnosis.disease}
                </p>
                 <p className="text-sm text-muted-foreground">{diagnosis?.diagnosis.diagnosis}</p>
              </div>

              {recommendations && (
                <div>
                  <h3 className="font-semibold flex items-center gap-2 mb-2">
                    <Stethoscope className="w-5 h-5" /> Treatment Advice
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => speak(recommendations, lang)}
                      disabled={isSpeaking}
                      className="w-6 h-6"
                    >
                      <Volume2 className="w-4 h-4" />
                    </Button>
                  </h3>
                  <div className="prose prose-sm max-w-none text-card-foreground bg-muted/50 p-4 rounded-md">
                    {recommendations}
                  </div>
                </div>
              )}
            </CardContent>
            <CardFooter>
              <Button onClick={handleReset} className="w-full">
                Check Another Plant
              </Button>
            </CardFooter>
          </>
        );
      case 'error':
        return (
          <>
            <CardHeader>
              <CardTitle>Analysis Failed</CardTitle>
            </CardHeader>
            <CardContent>
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            </CardContent>
            <CardFooter>
              <Button onClick={handleReset} variant="outline" className="w-full">
                Try Again
              </Button>
            </CardFooter>
          </>
        );
      case 'upload':
      default:
        return (
          <>
            <CardHeader className="items-center text-center">
              <CardTitle className="font-headline text-2xl">
                Crop Disease Detection
              </CardTitle>
              <CardDescription>
                Upload or take a photo of your plant to check for diseases.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={uploadMethod} onValueChange={(value) => setUploadMethod(value as UploadMethod)}>
                 <TabsList className="grid w-full grid-cols-2">
                   <TabsTrigger value="file"><Upload className="mr-2 h-4 w-4"/> Upload File</TabsTrigger>
                   <TabsTrigger value="camera"><Camera className="mr-2 h-4 w-4"/> Use Camera</TabsTrigger>
                 </TabsList>
                 <TabsContent value="file" className="mt-4">
                    <label
                      htmlFor="dropzone-file"
                      className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted"
                    >
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-10 h-10 mb-3 text-muted-foreground" />
                        <p className="mb-2 text-sm text-muted-foreground">
                          <span className="font-semibold">Click to upload</span> or drag and drop
                        </p>
                        <p className="text-xs text-muted-foreground">
                          PNG, JPG, or WEBP
                        </p>
                      </div>
                      <Input
                        ref={fileInputRef}
                        id="dropzone-file"
                        type="file"
                        className="hidden"
                        accept="image/png, image/jpeg, image/webp"
                        onChange={handleFileChange}
                      />
                    </label>
                 </TabsContent>
                 <TabsContent value="camera" className="mt-4">
                   <div className="w-full aspect-video bg-muted rounded-md overflow-hidden flex flex-col items-center justify-center relative">
                     <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                     {hasCameraPermission === false && (
                       <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                         <Alert variant="destructive" className="w-auto">
                            <AlertCircle className="h-4 w-4" />
                            <AlertTitle>Camera Access Required</AlertTitle>
                            <AlertDescription>
                              Please allow camera access.
                            </AlertDescription>
                         </Alert>
                       </div>
                     )}
                   </div>
                   <div className="flex items-center gap-2 mt-4">
                        <Button onClick={handleTakePhoto} disabled={hasCameraPermission !== true} className="w-full">
                           <Camera className="mr-2 h-4 w-4"/>
                           Take Photo
                        </Button>
                        <Button onClick={handleSwitchCamera} disabled={hasCameraPermission !== true} variant="outline" size="icon">
                            <RefreshCw className="h-5 w-5"/>
                            <span className="sr-only">Switch Camera</span>
                        </Button>
                    </div>
                 </TabsContent>
              </Tabs>
            </CardContent>
          </>
        );
    }
  };

  return (
    <div className="container mx-auto py-8 px-4 flex justify-center">
      <div className="w-full max-w-4xl flex flex-col md:flex-row gap-8">
        <div className="flex-1">
          <Card className="min-h-[550px]">
            {renderContent()}
          </Card>
        </div>
        <div className="flex-1">
          <Card className="overflow-hidden sticky top-20">
            <CardHeader>
              <CardTitle>Your Plant</CardTitle>
              <CardDescription>
                Image preview will appear here.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="aspect-square w-full bg-muted rounded-md flex items-center justify-center">
                {imagePreview ? (
                  <Image
                    src={imagePreview}
                    alt="Plant preview"
                    width={500}
                    height={500}
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover w-full h-full"
                    data-ai-hint="plant disease"
                  />
                ) : (
                  <p className="text-muted-foreground">No image selected</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
