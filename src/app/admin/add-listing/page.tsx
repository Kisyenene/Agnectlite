
'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Briefcase, Home, Mountain, Package, Film, Loader2, Wand2 } from 'lucide-react';
import Image from 'next/image';
import { getListingVideo } from '@/app/actions';
import type { GenerateListingVideoOutput } from '@/ai/flows/generate-listing-video';
import { Separator } from '@/components/ui/separator';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { getStorage, ref, uploadString, getDownloadURL } from 'firebase/storage';

type ImagePreviews = {
  product: string | null;
  business: string | null;
  house: string | null;
  land: string | null;
};

type VideoPreviews = {
  product: string | null;
  business: string | null;
  house: string | null;
  land: string | null;
};

type Titles = {
  product: string;
  business: string;
  house: string;
  land: string;
};

type ListingType = keyof ImagePreviews;

export default function AddListingPage() {
  const { toast } = useToast();
  const [imagePreviews, setImagePreviews] = useState<ImagePreviews>({
    product: null,
    business: null,
    house: null,
    land: null,
  });
  const [videoPreviews, setVideoPreviews] = useState<VideoPreviews>({
    product: null,
    business: null,
    house: null,
    land: null,
  });
  const [titles, setTitles] = useState<Titles>({
    product: '',
    business: '',
    house: '',
    land: '',
  });
  const [isGeneratingVideo, setIsGeneratingVideo] = useState<ListingType | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<ListingType | null>(null);

  const handleImageChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: ListingType
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews((prev) => ({
          ...prev,
          [type]: reader.result as string,
        }));
        setVideoPreviews((prev) => ({ ...prev, [type]: null }));
      };
      reader.readAsDataURL(file);
    } else {
      setImagePreviews((prev) => ({ ...prev, [type]: null }));
    }
  };
  
  const handleVideoChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: ListingType
  ) => {
     const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('video/')) {
        toast({
          title: 'Invalid File Type',
          description: 'Please upload a video file (MP4, WebM, etc.).',
          variant: 'destructive',
        });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setVideoPreviews((prev) => ({
          ...prev,
          [type]: reader.result as string,
        }));
      };
      reader.readAsDataURL(file);
    } else {
      setVideoPreviews((prev) => ({ ...prev, [type]: null }));
    }
  }

  const handleTitleChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: ListingType
  ) => {
    setTitles(prev => ({...prev, [type]: e.target.value}));
  }

  const handleGenerateVideo = async (type: ListingType) => {
    const image = imagePreviews[type];
    const title = titles[type];
    if (!image) {
        toast({
            variant: 'destructive',
            title: 'No Image Selected',
            description: 'Please upload an image before generating a video.',
        });
        return;
    }
     if (!title) {
        toast({
            variant: 'destructive',
            title: 'Title Required',
            description: 'Please enter a title for the listing before generating a video.',
        });
        return;
    }

    setIsGeneratingVideo(type);
    const result = await getListingVideo(image, title);
    setIsGeneratingVideo(null);

    if (result.error || !result.data) {
       toast({
        variant: 'destructive',
        title: 'Video Generation Failed',
        description: result.error || 'An unknown error occurred.',
      });
    } else {
        const data = result.data as GenerateListingVideoOutput;
        setVideoPreviews((prev) => ({ ...prev, [type]: data.videoDataUri }));
        toast({
            title: 'Video Generated Successfully!',
            description: 'A promotional video has been created for your listing.',
        })
    }
  }
  
  const uploadMedia = async (dataUri: string, path: string): Promise<string> => {
    const storage = getStorage();
    const storageRef = ref(storage, path);
    const result = await uploadString(storageRef, dataUri, 'data_url');
    return getDownloadURL(result.ref);
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>, type: ListingType) => {
    e.preventDefault();
    setIsSubmitting(type);
    const formData = new FormData(e.currentTarget);
    const title = formData.get('title') || formData.get('name') as string;

    const imageUri = imagePreviews[type];
    if (!imageUri) {
        toast({ variant: 'destructive', title: 'Image Required', description: 'Please upload an image for the listing.' });
        setIsSubmitting(null);
        return;
    }

    try {
        const imageUrl = await uploadMedia(imageUri, `listings/${type}/${Date.now()}_image.jpg`);
        
        let videoUrl: string | undefined = undefined;
        const videoUri = videoPreviews[type];
        if (videoUri) {
             videoUrl = await uploadMedia(videoUri, `listings/${type}/${Date.now()}_video.mp4`);
        }

        let listingData: any = {
            title,
            price: Number(formData.get('price')),
            imageUrl,
            videoUrl,
        };

        if (type === 'product') {
            listingData = {
                ...listingData,
                name: title,
                vendor: formData.get('vendor'),
                // These are just placeholders, ideally they come from the AI analysis
                category: 'Uncategorized',
                description: 'A quality product.',
                stock: 100,
            }
             await addDoc(collection(db, 'products'), listingData);
        } else {
            listingData = {
                ...listingData,
                type,
                location: formData.get('location'),
            }
             if (type === 'business') {
                listingData.revenue = Number(formData.get('revenue'));
            } else if (type === 'house') {
                listingData.bedrooms = Number(formData.get('bedrooms'));
                listingData.bathrooms = Number(formData.get('bathrooms'));
            } else if (type === 'land') {
                listingData.size = formData.get('size');
            }
             await addDoc(collection(db, 'listings'), listingData);
        }

        toast({
            title: `${type.charAt(0).toUpperCase() + type.slice(1)} Added`,
            description: `The listing "${title}" has been successfully created.`,
        });

        // Reset form
        (e.target as HTMLFormElement).reset();
        setImagePreviews(prev => ({ ...prev, [type]: null }));
        setVideoPreviews(prev => ({ ...prev, [type]: null }));
        setTitles(prev => ({ ...prev, [type]: '' }));
    } catch (error) {
        console.error("Error adding listing:", error);
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
        toast({
            variant: 'destructive',
            title: 'Submission Failed',
            description: errorMessage,
        });
    } finally {
        setIsSubmitting(null);
    }
  };

  const renderMediaPreviews = (type: ListingType) => (
    <div className='mt-4 space-y-6'>
        {imagePreviews[type] && (
            <div>
                <Label>Image Preview</Label>
                <div className="relative mt-2 w-48 h-48 rounded-md overflow-hidden border">
                    <Image
                    src={imagePreviews[type]!}
                    alt={`${type} preview`}
                    fill
                    style={{ objectFit: 'cover' }}
                    />
                </div>
            </div>
        )}
        {videoPreviews[type] && (
             <div>
                <Label>Video Preview</Label>
                <video src={videoPreviews[type]!} controls className="w-full mt-2 max-w-sm rounded-md border" />
            </div>
        )}
    </div>
  );
  
  const renderMediaInputs = (type: ListingType) => (
    <>
      <div className="space-y-2">
        <Label htmlFor={`${type}-image`}>Photo</Label>
        <Input
          id={`${type}-image`}
          name="image"
          type="file"
          accept="image/*"
          onChange={(e) => handleImageChange(e, type)}
        />
      </div>

      <Separator className="my-6" />

      <div className="space-y-4">
        <h4 className="text-sm font-medium flex items-center gap-2"><Film className="w-4 h-4" /> Optional Video</h4>
        <div className="space-y-2">
            <Label htmlFor={`${type}-video`}>Upload a short video</Label>
            <Input
              id={`${type}-video`}
              name="video"
              type="file"
              accept="video/mp4,video/webm"
              onChange={(e) => handleVideoChange(e, type)}
            />
        </div>
         <div className="flex items-center gap-4">
            <Separator className="flex-1" />
            <span className="text-xs text-muted-foreground">OR</span>
            <Separator className="flex-1" />
          </div>
        <Button 
            type="button" 
            variant="outline"
            onClick={() => handleGenerateVideo(type)}
            disabled={isGeneratingVideo !== null || isSubmitting !== null}
            className="w-full"
        >
            {isGeneratingVideo === type ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...</>
            ) : (
                <><Wand2 className="mr-2 h-4 w-4" /> Generate Video with AI</>
            )}
        </Button>
      </div>

      {renderMediaPreviews(type)}
    </>
  );
  
   const isFormDisabled = isSubmitting !== null || isGeneratingVideo !== null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add New Listing</CardTitle>
        <CardDescription>
          Create a new listing. Upload photos and optionally add or generate a short video.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="product" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="product" disabled={isFormDisabled}>
              <Package className="w-4 h-4 mr-2" />
              Product
            </TabsTrigger>
            <TabsTrigger value="business" disabled={isFormDisabled}>
              <Briefcase className="w-4 h-4 mr-2" />
              Business
            </TabsTrigger>
            <TabsTrigger value="house" disabled={isFormDisabled}>
              <Home className="w-4 h-4 mr-2" />
              House
            </TabsTrigger>
            <TabsTrigger value="land" disabled={isFormDisabled}>
              <Mountain className="w-4 h-4 mr-2" />
              Land
            </TabsTrigger>
          </TabsList>

          <TabsContent value="product">
            <form
              onSubmit={(e) => handleSubmit(e, 'product')}
              className="space-y-4"
            >
              <fieldset disabled={isSubmitting === 'product'} className="space-y-4">
              <CardContent className="p-0 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="product-name">Product Name</Label>
                  <Input
                    id="product-name"
                    name="name"
                    placeholder="e.g., Premium Maize Seeds"
                    required
                    value={titles.product}
                    onChange={(e) => handleTitleChange(e, 'product')}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="product-price">Price (UGX)</Label>
                    <Input
                      id="product-price"
                      name="price"
                      type="number"
                      placeholder="e.g., 25000"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="product-vendor">Vendor</Label>
                    <Input
                      id="product-vendor"
                      name="vendor"
                      placeholder="e.g., Farm Supplies Ltd."
                      required
                    />
                  </div>
                </div>
                {renderMediaInputs('product')}
              </CardContent>
              <CardFooter className="p-0 pt-6">
                <Button type="submit" className="w-full" disabled={isFormDisabled}>
                  {isSubmitting === 'product' ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Saving...</> : 'Save Product'}
                </Button>
              </CardFooter>
              </fieldset>
            </form>
          </TabsContent>

          <TabsContent value="business">
            <form
              onSubmit={(e) => handleSubmit(e, 'business')}
              className="space-y-4"
            >
             <fieldset disabled={isSubmitting === 'business'} className="space-y-4">
              <CardContent className="p-0 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="business-title">Business Title</Label>
                  <Input
                    id="business-title"
                    name="title"
                    placeholder="e.g., Thriving Supermarket"
                    required
                    value={titles.business}
                    onChange={(e) => handleTitleChange(e, 'business')}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="business-price">Price (UGX)</Label>
                    <Input
                      id="business-price"
                      name="price"
                      type="number"
                      placeholder="e.g., 500000000"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="business-revenue">Annual Revenue (UGX)</Label>
                    <Input
                      id="business-revenue"
                      name="revenue"
                      type="number"
                      placeholder="e.g., 200000000"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="business-location">Location</Label>
                  <Input
                    id="business-location"
                    name="location"
                    placeholder="e.g., Kampala"
                    required
                  />
                </div>
                {renderMediaInputs('business')}
              </CardContent>
              <CardFooter className="p-0 pt-6">
                <Button type="submit" className="w-full" disabled={isFormDisabled}>
                   {isSubmitting === 'business' ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Saving...</> : 'Save Business'}
                </Button>
              </CardFooter>
              </fieldset>
            </form>
          </TabsContent>

          <TabsContent value="house">
            <form
              onSubmit={(e) => handleSubmit(e, 'house')}
              className="space-y-4"
            >
              <fieldset disabled={isSubmitting === 'house'} className="space-y-4">
              <CardContent className="p-0 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="house-title">House Title</Label>
                  <Input
                    id="house-title"
                    name="title"
                    placeholder="e.g., Spacious 4-Bedroom House"
                    required
                    value={titles.house}
                    onChange={(e) => handleTitleChange(e, 'house')}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="house-price">Price (UGX)</Label>
                    <Input
                      id="house-price"
                      name="price"
                      type="number"
                      placeholder="e.g., 450000000"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="house-location">Location</Label>
                    <Input
                      id="house-location"
                      name="location"
                      placeholder="e.g., Muyenga, Kampala"
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="house-bedrooms">Bedrooms</Label>
                    <Input
                      id="house-bedrooms"
                      name="bedrooms"
                      type="number"
                      placeholder="e.g., 4"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="house-bathrooms">Bathrooms</Label>
                    <Input
                      id="house-bathrooms"
                      name="bathrooms"
                      type="number"
                      placeholder="e.g., 3"
                      required
                    />
                  </div>
                </div>
                {renderMediaInputs('house')}
              </CardContent>
              <CardFooter className="p-0 pt-6">
                <Button type="submit" className="w-full" disabled={isFormDisabled}>
                   {isSubmitting === 'house' ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Saving...</> : 'Save House'}
                </Button>
              </CardFooter>
              </fieldset>
            </form>
          </TabsContent>

          <TabsContent value="land">
            <form
              onSubmit={(e) => handleSubmit(e, 'land')}
              className="space-y-4"
            >
              <fieldset disabled={isSubmitting === 'land'} className="space-y-4">
              <CardContent className="p-0 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="land-title">Land Title</Label>
                  <Input
                    id="land-title"
                    name="title"
                    placeholder="e.g., 5 Acres of Farmland"
                    required
                    value={titles.land}
                    onChange={(e) => handleTitleChange(e, 'land')}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="land-price">Price (UGX)</Label>
                    <Input
                      id="land-price"
                      name="price"
                      type="number"
                      placeholder="e.g., 100000000"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="land-size">Size</Label>
                    <Input
                      id="land-size"
                      name="size"
                      placeholder="e.g., 5 Acres"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="land-location">Location</Label>
                  <Input
                    id="land-location"
                    name="location"
                    placeholder="e.g., Wakiso"
                    required
                  />
                </div>
                 {renderMediaInputs('land')}
              </CardContent>
              <CardFooter className="p-0 pt-6">
                <Button type="submit" className="w-full" disabled={isFormDisabled}>
                  {isSubmitting === 'land' ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Saving...</> : 'Save Land'}
                </Button>
              </CardFooter>
              </fieldset>
            </form>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
