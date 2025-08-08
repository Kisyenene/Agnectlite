'use client';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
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
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Upload,
  Loader2,
  AlertCircle,
  Wand2,
  Check,
  Camera,
  RefreshCw,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getProductInfoFromImage } from '@/app/actions';
import type { AnalyzeProductImageOutput } from '@/ai/flows/analyze-product-image';
import { resizeImage } from '@/lib/utils';


type Step = 'upload' | 'analyzing' | 'details' | 'error';
type UploadMethod = 'file' | 'camera';
type FacingMode = 'user' | 'environment';

export default function NewProductPage() {
  const [step, setStep] = useState<Step>('upload');
  const [uploadMethod, setUploadMethod] = useState<UploadMethod>('file');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [productDetails, setProductDetails] = useState<AnalyzeProductImageOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [facingMode, setFacingMode] = useState<FacingMode>('environment');


  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();
  const router = useRouter();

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
  }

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

  const handleAnalysis = async (dataUri: string) => {
    setStep('analyzing');
    setError(null);
    setProgress(0);

    const interval = setInterval(() => {
      setProgress((prev) => (prev >= 90 ? 90 : prev + 10));
    }, 200);

    try {
      const result = await getProductInfoFromImage(dataUri);
      clearInterval(interval);
      setProgress(100);

      if (result.error || !result.data) {
        throw new Error(result.error || 'Failed to get product details.');
      }
      
      setProductDetails(result.data as AnalyzeProductImageOutput);
      setStep('details');
      toast({
        title: 'Analysis Complete',
        description: 'Product details have been pre-filled.',
      });

    } catch (e: unknown) {
      clearInterval(interval);
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      setError(errorMessage);
      setStep('error');
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: errorMessage,
      });
    }
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, you would save the product details to a database
    toast({
        title: 'Product Saved!',
        description: `${productDetails?.productName} has been added to your store.`,
    })
    router.push('/vendor/products');
  }

  const handleReset = () => {
    setStep('upload');
    setImagePreview(null);
    setProductDetails(null);
    setError(null);
    setProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="grid md:grid-cols-3 gap-8">
      <div className="md:col-span-2">
        <Card>
          {step === 'upload' && (
            <>
              <CardHeader>
                <CardTitle>Add New Product</CardTitle>
                <CardDescription>
                  Upload a picture or use your camera. Our system will analyze it and pre-fill the product details for you.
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
                     <div className="w-full aspect-video bg-muted rounded-md overflow-hidden flex flex-col items-center justify-center">
                       <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                       {hasCameraPermission === false && (
                         <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertTitle>Camera Access Required</AlertTitle>
                            <AlertDescription>
                              Please allow camera access in your browser to use this feature.
                            </AlertDescription>
                         </Alert>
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
          )}

          {step === 'analyzing' && (
            <>
              <CardHeader className="items-center text-center">
                <Wand2 className="w-12 h-12 text-primary animate-pulse mb-4" />
                <CardTitle>Analysis in Progress</CardTitle>
                <CardDescription>
                  Our system is identifying your product. Please wait.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Progress value={progress} className="w-full" />
                <p className="text-center text-sm text-muted-foreground mt-2">{progress}%</p>
              </CardContent>
            </>
          )}

          {step === 'details' && productDetails && (
            <form onSubmit={handleSaveProduct}>
              <CardHeader>
                <CardTitle>Confirm Product Details</CardTitle>
                <CardDescription>
                  The system has pre-filled the details. Please review, add a price, and save.
                </Description>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="product-name">Product Name</Label>
                    <Input id="product-name" defaultValue={productDetails.productName} required/>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Input id="category" defaultValue={productDetails.category} required/>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea id="description" defaultValue={productDetails.description} required rows={5} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                        <Label htmlFor="price">Price (UGX)</Label>
                        <Input id="price" type="number" placeholder="e.g., 25000" required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="stock">Stock Quantity</Label>
                        <Input id="stock" type="number" placeholder="e.g., 100" required />
                    </div>
                </div>
              </CardContent>
              <CardFooter className="gap-4">
                 <Button type="submit" className="w-full">
                    <Check className="mr-2 h-4 w-4" />
                    Save Product
                 </Button>
                 <Button variant="outline" onClick={handleReset} className="w-full">
                    Start Over
                </Button>
              </CardFooter>
            </form>
          )}

           {step === 'error' && (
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
          )}

        </Card>
      </div>
      <div className="md:col-span-1">
        <Card className="overflow-hidden sticky top-20">
            <CardHeader>
                <CardTitle>Product Image</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="aspect-square w-full bg-muted rounded-md flex items-center justify-center">
                    {imagePreview ? (
                    <Image
                        src={imagePreview}
                        alt="Product preview"
                        width={400}
                        height={400}
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover w-full h-full"
                        data-ai-hint="product image"
                    />
                    ) : (
                    <p className="text-muted-foreground text-center p-4">Your uploaded or captured image will appear here.</p>
                    )}
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
