
'use client';
import * as React from 'react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Leaf,
  LineChart,
  CloudSun,
  MessageSquare,
  Volume2,
  TrendingUp,
  TrendingDown,
  Phone,
  Building,
  BrainCircuit
} from 'lucide-react';
import { useSpeech } from '@/hooks/use-speech';
import type { Language, Commodity, Expert, WeatherData } from '@/lib/types';
import { weatherData as mockWeatherData } from '@/lib/mock-data';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Separator } from './ui/separator';
import Image from 'next/image';
import { useAppContext } from '@/hooks/use-app-context';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Skeleton } from './ui/skeleton';

const featureCards = [
   {
    id: 'crop_disease_detection',
    label: 'Crop Disease Detection',
    description: 'Advanced disease detection',
    icon: Leaf,
    href: '/disease-detection',
    color: 'text-green-600',
  },
   {
    id: 'crop_advisory',
    label: 'Crop Advisory',
    description: 'Get expert crop advice',
    icon: BrainCircuit,
    href: '/crop-advisory',
    color: 'text-cyan-600',
  },
  {
    id: 'market_prices',
    label: 'Market Prices',
    description: 'Live commodity prices',
    icon: LineChart,
    color: 'text-blue-600',
  },
  {
    id: 'weather',
    label: 'Weather',
    description: '5-day local forecast',
    icon: CloudSun,
    color: 'text-yellow-600',
  },
];

const translations: Record<string, Record<Language, string>> = {
  welcome_message: {
    'en-US': 'Welcome to Agnect. Tap an icon or a speaker to begin.',
    'lug-UG': 'Tukwanirizza ku Agnect. Nyiga ku kabonero oba akogere okutandika.',
    'sw-KE': 'Karibu Agnect. Gusa aikoni au spika ili kuanza.',
    'nyn-UG': 'Twakushemerirewa aha Agnect. Koma aha kashushani nari omugambi kutandika.',
    'fr-FR': 'Bienvenue sur Agnect. Appuyez sur une icône ou un haut-parleur pour commencer.',
    'es-ES': 'Bienvenido a Agnect. Toca un ícono o un altavoz para comenzar.',
    'ach-UG': 'Morembe i Agnect. Kony ku cal, onyo kony ikare me acaki.',
    'teo-UG': 'Eyalama Agnect. Kobu kanu, onyo komu ekanisa me atemar.',
    'lgg-UG': 'Ondoa Agnect. Mvi dri, ongo mvi azini ma otundu ri.',
    'rto-UG': 'Turakusangaire ha Agnect. Koma ha kishushani rundi ha mugambi kutandika.',
    'nyo-UG': 'Tukusangaire ha Agnect. Koma ha kishushani rundi ha mugambi kutandika.',
    'lko-UG': 'Omusabe ku Agnect. Koma ahakihwani rundi omugambi kutandika.',
    'rw-RW': 'Murakaza neza kuri Agnect. Kanda ku gashusho cyangwa indangururamajwi kugirango utangire.',
    'ln-CD': 'Boyei malamu na Agnect. Finá na elembo to na elobeli mpo na kobanda.',
    'am-ET': 'ወደ Agnect እንኳን በደህና መጡ። ለመጀመር አዶ ወይም ድምጽ ማጉያ ይንኩ።',
  },
  farmers_helper: {
    'en-US': "Farmer's Helper",
    'lug-UG': 'Omuyambi w\'omulimi',
    'sw-KE': 'Msaidizi wa Mkulima',
    'nyn-UG': 'Omuhwezi w\'omurimi',
    'fr-FR': 'L\'assistant de l\'agriculteur',
    'es-ES': 'Ayudante del agricultor',
    'ach-UG': 'Lacan pa Farmer',
    'teo-UG': 'Ekonyen kos Farmer',
    'lgg-UG': 'Opi ma Mungu ni',
    'rto-UG': 'Omuhwezi w\'omurimi',
    'nyo-UG': 'Omuhwezi w\'omurimi',
    'lko-UG': 'Omwatsi w\'omulimi',
    'rw-RW': 'Ubufasha bw\'umuhinzi',
    'ln-CD': 'Mosalisi ya Moloni',
    'am-ET': 'የገበሬው ረዳት',
  },
  empower_farmers: {
    'en-US': 'Empower farmers, connect markets, and thrive globally.',
    'lug-UG': 'Tuyamba abalimi, tubagatta ku butale, era tukulaakulane wamu ensi yonna.',
    'sw-KE': 'Wezesha wakulima, unganisha masoko, na ufanikiwe kimataifa.',
    'nyn-UG': 'Nituhwera abarimi, nitubahuza n\'obutare, kandi nitukura omu nsi yoona.',
    'fr-FR': 'Autonomiser les agriculteurs, connecter les marchés et prospérer à l\'échelle mondiale.',
    'es-ES': 'Empoderar a los agricultores, conectar mercados y prosperar globalmente.',
    'ach-UG': 'Kony jo ma farmer, cwer piny, ki kwo i lobo lung.',
    'teo-UG': 'Komanyanar farmers, kitopolor markets, ka akuriar araun.',
    'lgg-UG': 'Mvi farmers, mvi markets, ma ovu leทั่วโลก.',
    'rto-UG': 'Tuha amaani abarimi, tubahuze n\'obutale, kandi tukure omu nsi yoona.',
    'nyo-UG': 'Tuha amaani abarimi, tubahuze n\'obutale, kandi tukure omu nsi yoona.',
    'lko-UG': 'Hulirira abalimi, hulikirira amasoko, kandi okunde munsi yona.',
    'rw-RW': 'Ha imbaraga abahinzi, huza amasoko, kandi utere imbere ku isi yose.',
    'ln-CD': 'Pesá makasi na baloni, kotá na bazando, mpe bokóló na mokili mobimba.',
    'am-ET': 'ገበሬዎችን ማብቃት፣ ገበያዎችን ማገናኘት እና በዓለም አቀፍ ደረጃ ማደግ።',
  },
  crop_disease_detection: {
    'en-US': 'Crop Disease Detection',
    'lug-UG': 'Okukebera Obulwadde bw\'Ebirime',
    'sw-KE': 'Utambuzi wa Magonjwa ya Mazao',
    'nyn-UG': 'Okureba endwara z\'ebirime',
    'fr-FR': 'Détection des maladies des cultures',
    'es-ES': 'Detección de enfermedades de cultivos',
    'ach-UG': 'Neno Two me Pot',
    'teo-UG': 'Akiroan kos Two',
    'lgg-UG': 'Andro ma dria',
    'rto-UG': 'Okureba Endwara z\'Ebyo-kurya',
    'nyo-UG': 'Okureba Endwara z\'Ebyokulya',
    'lko-UG': 'Erisaka Endwara sy\'ebyalya',
    'rw-RW': 'Kumenya Indwara z\'Ibihingwa',
    'ln-CD': 'Koyeba maladi ya bilanga',
    'am-ET': 'የሰብል በሽታን መለየት',
  },
  crop_disease_description: {
    'en-US': 'Advanced disease detection',
    'lug-UG': 'Okukebera obulwadde okw\'omulembe',
    'sw-KE': 'Utambuzi wa hali ya juu wa magonjwa',
    'nyn-UG': 'Okureba endwara okw\'omutaano',
    'fr-FR': 'Détection avancée des maladies',
    'es-ES': 'Detección avanzada de enfermedades',
    'ach-UG': 'Neno two ma oporo',
    'teo-UG': 'Akiroan kos two ma ejok',
    'lgg-UG': 'Andro ma dria ma ovu',
    'rto-UG': 'Okureba endwara okw\'omutindo',
    'nyo-UG': 'Okureba endwara okw\'omutindo',
    'lko-UG': 'Erisaka endwara okw\'omutindo',
    'rw-RW': 'Kumenya indwara ku buryo buhanitse',
    'ln-CD': 'Koyeba maladi na mayele ya likolo',
    'am-ET': 'የላቀ የበሽታ ምርመራ',
  },
  crop_advisory: {
    'en-US': 'Crop Advisory',
    'lug-UG': 'Amagezi ku Birime',
    'sw-KE': 'Ushauri wa Mazao',
    'nyn-UG': 'Obuhabuzi aha birime',
    'fr-FR': 'Conseils sur les cultures',
    'es-ES': 'Asesoramiento de cultivos',
    'ach-UG': 'Pwony me Pot',
    'teo-UG': 'Akiroan kos Pot',
    'lgg-UG': 'Ovu ma Pot',
    'rto-UG': 'Obuhabuzi bw\'Ebyo-kurya',
    'nyo-UG': 'Obuhabuzi bw\'Ebyokulya',
    'lko-UG': 'Obuhabuzi bw\'ebyalya',
    'rw-RW': 'Inama ku bihingwa',
    'ln-CD': 'Toli ya bilanga',
    'am-ET': 'የሰብል አማካሪ',
  },
  crop_advisory_description: {
    'en-US': 'Get expert crop advice',
    'lug-UG': 'Funa amagezi okuva mu bakugu',
    'sw-KE': 'Pata ushauri wa kitaalamu wa mazao',
    'nyn-UG': 'Tunga obuhabuzi bw\'abakugu',
    'fr-FR': 'Obtenez des conseils d\'experts sur les cultures',
    'es-ES': 'Obtenga asesoramiento experto sobre cultivos',
    'ach-UG': 'Nong pwony ki bot jo ma ongo',
    'teo-UG': 'Konyun akiroan kos apugan',
    'lgg-UG': 'Mvi ovu ma azini',
    'rto-UG': 'Tunga obuhabuzi kuruga hali abakugu',
    'nyo-UG': 'Tunga obuhabuzi kuruga hali abakugu',
    'lko-UG': 'Tunga obuhabuzi kuruga hali abakugu',
    'rw-RW': 'Bona inama z\'abahanga mu buhinzi',
    'ln-CD': 'Zwá toli ya bato ya mayele na bilanga',
    'am-ET': 'የባለሙያ የሰብል ምክር ያግኙ',
  },
  market_prices: {
    'en-US': 'Market Prices',
    'lug-UG': "Emiwendo gy'obutale",
    'sw-KE': 'Bei za Soko',
    'nyn-UG': 'Ebeiho z\'omu katare',
    'fr-FR': 'Prix du marché',
    'es-ES': 'Precios del mercado',
    'ach-UG': 'Bei me Ciro',
    'teo-UG': 'Ebeiit kos Ciro',
    'lgg-UG': 'Bei ma Ciro',
    'rto-UG': 'Ebeiho z\'omu Katale',
    'nyo-UG': 'Emihendo y\'omu Katale',
    'lko-UG': 'Emihendo y\'akasero',
    'rw-RW': 'Ibiciro ku Isoko',
    'ln-CD': 'Ntalo ya Zando',
    'am-ET': 'የገበያ ዋጋዎች',
  },
  market_prices_description: {
    'en-US': 'Live commodity prices',
    'lug-UG': 'Emiwendo gy\'ebyamaguzi egya kakano',
    'sw-KE': 'Bei za bidhaa moja kwa moja',
    'nyn-UG': 'Ebeiho z\'ebicuruzibwa eri aha',
    'fr-FR': 'Prix des matières premières en direct',
    'es-ES': 'Precios de productos básicos en vivo',
    'ach-UG': 'Bei me welo ma kwo',
    'teo-UG': 'Ebeiit kos welo ma kwo',
    'lgg-UG': 'Bei ma welo ma kwo',
    'rto-UG': 'Ebeiho z\'ebintu mubwire buno',
    'nyo-UG': 'Emihendo y\'ebintu mubwire buno',
    'lko-UG': 'Emihendo y\'ebintu mubwire buno',
    'rw-RW': 'Ibiciro by\'ibicuruzwa ako kanya',
    'ln-CD': 'Ntalo ya biloko na Zando',
    'am-ET': 'የቀጥታ የሸቀጦች ዋጋ',
  },
  weather: {
    'en-US': 'Weather',
    'lug-UG': 'Obudde',
    'sw-KE': 'Hali ya hewa',
    'nyn-UG': 'Obwire',
    'fr-FR': 'Météo',
    'es-ES': 'Clima',
    'ach-UG': 'Piny',
    'teo-UG': 'Akiru',
    'lgg-UG': 'Otu',
    'rto-UG': 'Obwire',
    'nyo-UG': 'Obwire',
    'lko-UG': 'Obwire',
    'rw-RW': 'Iteganyagihe',
    'ln-CD': 'Ntango',
    'am-ET': 'የአየር ሁኔታ',
  },
  weather_description: {
    'en-US': '5-day local forecast',
    'lug-UG': 'Entegeka y\'obudde y\'ennaku 5',
    'sw-KE': 'Utabiri wa siku 5 wa eneo lako',
    'nyn-UG': 'Okutegeka kw\'obwire okw\'ebiro 5',
    'fr-FR': 'Prévisions locales à 5 jours',
    'es-ES': 'Pronóstico local a 5 días',
    'ach-UG': 'Lok piny me nino 5',
    'teo-UG': 'Akiroan kos akiru me kwape 5',
    'lgg-UG': 'Otu ma ndri 5',
    'rto-UG': 'Okutegeka kw\'obwire okw\'ebiro 5',
    'nyo-UG': 'Okutegeka kw\'obwire okw\'ebiro 5',
    'lko-UG': 'Okutegeka kw\'obwire okw\'ebiro 5',
    'rw-RW': 'Iteganyagihe ry\'iminsi 5',
    'ln-CD': 'Emoniseli ya mikolo 5',
    'am-ET': 'የ 5 ቀን የአካባቢ ትንበያ',
  },
  talk_to_expert: {
    'en-US': 'Talk to Expert',
    'lug-UG': "Yogera n'omukugu",
    'sw-KE': 'Ongea na Mtaalamu',
    'nyn-UG': 'Gamba nomukugu',
    'fr-FR': 'Parler à un expert',
    'es-ES': 'Hablar con un experto',
    'ach-UG': 'Lok ki ngat ma ongo',
    'teo-UG': 'Kogana kos apugan',
    'lgg-UG': 'Mvi ni azini',
    'rto-UG': 'Gamba n\'omukugu',
    'nyo-UG': 'Gamba n\'omukugu',
    'lko-UG': 'Gamba n\'omukugu',
    'rw-RW': 'Vugana n\'inzobere',
    'ln-CD': 'Sololá na moyebi',
    'am-ET': 'ከባለሙያ ጋር ይነጋገሩ',
  },
  talk_to_expert_description: {
    'en-US': 'Connect with local advisors',
    'lug-UG': 'Gatta ku abawi b\'amagezi ab\'omu kitundu',
    'sw-KE': 'Ungana na washauri wa eneo lako',
    'nyn-UG': 'Yegayite n\'abahabuzi b\'ekitayomba',
    'fr-FR': 'Connectez-vous avec des conseillers locaux',
    'es-ES': 'Conéctese con asesores locales',
    'ach-UG': 'Cwer ki jo ma miyo pwony me kaka',
    'teo-UG': 'Kitopolor kos abalan me alos',
    'lgg-UG': 'Mvi ni azini ma alata',
    'rto-UG': 'Huza n\'abahabuzi b\'ekyanga',
    'nyo-UG': 'Huza n\'abahabuzi b\'ekyanga',
    'lko-UG': 'Huza n\'abahabuzi b\'ekyanga',
    'rw-RW': 'Huza n\'abajyanama b\'aho utuye',
    'ln-CD': 'Kutaná na batoli ya mboka',
    'am-ET': 'ከአካባቢ አማካሪዎች ጋር ይገናኙ',
  },
  admin_panel: {
    'en-US': 'Admin Panel',
    'lug-UG': 'Ekifo Kyabakulu',
    'sw-KE': 'Jopo la Usimamizi',
    'nyn-UG': 'Ahabakuru',
    'fr-FR': "Panneau d'administration",
    'es-ES': 'Panel de administración',
    'ach-UG': 'Ka me Ker',
    'teo-UG': 'Ekanisa kos Ker',
    'lgg-UG': 'Azini ma Ker',
    'rto-UG': 'Ahabakuru',
    'nyo-UG': 'Ahabakuru',
    'lko-UG': 'Ahabakuru',
    'rw-RW': 'Igenzura ry\'abayobozi',
    'ln-CD': 'Esika ya bakambi',
    'am-ET': 'የአስተዳዳሪ ፓነል',
  },
  admin_panel_description: {
    'en-US': 'Access administrator tools and settings.',
    'lug-UG': 'Genda ku bikola n\'entegeka z\'abakulu.',
    'sw-KE': 'Fikia zana na mipangilio ya msimamizi.',
    'nyn-UG': 'Ingira omu by\'okukoresa n\'entekaniza z\'abakuru.',
    'fr-FR': 'Accédez aux outils et paramètres d\'administration.',
    'es-ES': 'Acceda a las herramientas y configuraciones de administrador.',
    'ach-UG': 'Don i jami ki yub me ker.',
    'teo-UG': 'Ingarakinete kos jamini ka itetapan kos ker.',
    'lgg-UG': 'Mvi ni azini ma ker ri.',
    'rto-UG': 'Taaha omu byokukozesa n\'entekaniza z\'abakuru.',
    'nyo-UG': 'Taaha omu byokukozesa n\'entekaniza z\'abakuru.',
    'lko-UG': 'Taaha omu byokukozesa n\'entekaniza z\'abakuru.',
    'rw-RW': 'Gera ku bikoresho n\'igenamiterere by\'umuyobozi.',
    'ln-CD': 'Kɔtɔ na bisaleli mpe na mabongisi ya mokambi.',
    'am-ET': 'የአስተዳዳሪ መሳሪያዎችን እና ቅንብሮችን ይድረሱ።',
  },
  core_features: {
    'en-US': 'Core Features',
    'lug-UG': 'Ebikulu',
    'sw-KE': 'Vipengele vya Msingi',
    'nyn-UG': 'Eby\'omugasho',
    'fr-FR': 'Fonctionnalités de base',
    'es-ES': 'Características principales',
    'ach-UG': 'Jami ma Pire Tek',
    'teo-UG': 'Ebyo ma Etek',
    'lgg-UG': 'Azini ma Tek',
    'rto-UG': 'Eby\'omugaso',
    'nyo-UG': 'Eby\'omugaso',
    'lko-UG': 'Eby\'omugaso',
    'rw-RW': 'Ibikoresho by\'ingenzi',
    'ln-CD': 'Makambo ya ntina',
    'am-ET': 'ዋና ዋና ባህሪያት',
  },
  select_feature: {
    'en-US': 'Select a feature to get started',
    'lug-UG': 'Londawo ky\'oyagala okukola otandike',
    'sw-KE': 'Chagua kipengele ili kuanza',
    'nyn-UG': 'Tora eky\'okukora otandikire',
    'fr-FR': 'Sélectionnez une fonctionnalité pour commencer',
    'es-ES': 'Seleccione una función para comenzar',
    'ach-UG': 'Yer gin ma imitoo me cako',
    'teo-UG': 'Konu ekyo kos atemar',
    'lgg-UG': 'Mvi azini ma otundu',
    'rto-UG': 'Tora eky\'okukora otandike',
    'nyo-UG': 'Tora eky\'okukora otandike',
    'lko-UG': 'Tora eky\'okukora otandike',
    'rw-RW': 'Hitamo igikoresho kugirango utangire',
    'ln-CD': 'Poná likambo mpo na kobanda',
    'am-ET': 'ለመጀመር አንድ ባህሪ ይምረጡ',
  },
};

export function Dashboard() {
  const { speak, isSpeaking } = useSpeech();
  const { language, user } = useAppContext();
  const [commodities, setCommodities] = React.useState<Commodity[]>([]);
  const [experts, setExperts] = React.useState<Expert[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const comCollection = collection(db, 'commodities');
        const expCollection = collection(db, 'experts');
        
        const [comSnapshot, expSnapshot] = await Promise.all([
          getDocs(comCollection),
          getDocs(expCollection)
        ]);
        
        const comList = comSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Commodity));
        const expList = expSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Expert));

        setCommodities(comList);
        setExperts(expList);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);


  const handleSpeak = (text: string) => {
    speak(text, language);
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <Card className="mb-8">
        <CardHeader className="flex flex-row justify-between items-start">
          <div>
            <CardTitle className="font-headline text-3xl">
              {translations.farmers_helper[language]}
            </CardTitle>
            <CardDescription className="text-lg text-muted-foreground">
              {translations.empower_farmers[language]}
            </CardDescription>
          </div>
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="icon"
              onClick={() => handleSpeak(translations.welcome_message[language])}
              aria-label="Play welcome message"
              disabled={isSpeaking}
            >
              <Volume2 className="h-5 w-5" />
            </Button>
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Main Feature Grid */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>{translations.core_features[language]}</CardTitle>
            <CardDescription>{translations.select_feature[language]}</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {featureCards.map((feature) => {
              const cardContent = (
                <div className="flex flex-col items-center justify-center text-center p-4 h-full">
                  <feature.icon className={`w-12 h-12 mb-4 ${feature.color}`} />
                  <p className="font-semibold font-headline">
                    {translations[feature.id] ? translations[feature.id][language] : feature.label}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">{translations[`${feature.id}_description`] ? translations[`${feature.id}_description`][language] : feature.description}</p>
                </div>
              );

              return (
                <Card
                  key={feature.id}
                  className="hover:bg-accent hover:border-primary/50 transition-all cursor-pointer"
                >
                  {feature.href ? (
                    <Link href={feature.href} className="block h-full">
                      {cardContent}
                    </Link>
                  ) : (
                    cardContent
                  )}
                </Card>
              );
            })}
          </CardContent>
        </Card>

        {/* Weather Forecast */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CloudSun className="w-6 h-6 text-yellow-500" />
              <span>{translations.weather[language]}</span>
            </CardTitle>
            <CardDescription>{translations.weather_description[language]}</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {mockWeatherData.map((day: WeatherData, index: number) => (
                <li key={index} className="flex items-center justify-between p-2 rounded-md hover:bg-accent">
                  <div className="flex items-center gap-4">
                    <day.icon className="w-8 h-8 text-muted-foreground" />
                    <div>
                      <p className="font-semibold">{day.day}</p>
                      <p className="text-sm text-muted-foreground">{day.temp}</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleSpeak(`${day.day}: ${day.temp}. ${day.description}`)}
                    disabled={isSpeaking}
                  >
                    <Volume2 className="w-5 h-5" />
                  </Button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Market Prices */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LineChart className="w-6 h-6 text-blue-500" />
              <span>{translations.market_prices[language]}</span>
            </CardTitle>
            <CardDescription>{translations.market_prices_description[language]}</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}
              </div>
            ) : (
              <ul className="space-y-1">
                {commodities.map((item) => (
                  <li key={item.id} className="flex items-center justify-between p-2 rounded-md hover:bg-accent">
                    <div className="flex items-center gap-2">
                      {item.changeType === 'increase' ? <TrendingUp className="w-5 h-5 text-green-500"/> : <TrendingDown className="w-5 h-5 text-red-500"/>}
                      <div>
                        <p className="font-semibold">{item.name}</p>
                        <p className="text-sm">{item.price}</p>
                      </div>
                    </div>
                    <span className={`text-sm font-medium ${item.changeType === 'increase' ? 'text-green-600' : 'text-red-600'}`}>{item.change}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
        
        {/* Expert List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-6 h-6 text-purple-500" />
              <span>{translations.talk_to_expert[language]}</span>
            </CardTitle>
            <CardDescription>{translations.talk_to_expert_description[language]}</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
               <div className="space-y-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-3 w-32" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <ul className="space-y-4">
                {experts.map((expert, index) => (
                  <React.Fragment key={expert.id}>
                    <li className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <Avatar>
                          <AvatarImage asChild>
                            <Image src={expert.avatarUrl} alt={expert.name} width={40} height={40} sizes="40px" data-ai-hint="person portrait" />
                          </AvatarImage>
                          <AvatarFallback>{expert.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-semibold">{expert.name}</p>
                          <p className="text-sm text-muted-foreground">{expert.title}</p>
                        </div>
                      </div>
                      <Button size="sm">
                        <Phone className="w-4 h-4 mr-2"/>
                        Call
                      </Button>
                    </li>
                    {index < experts.length - 1 && <Separator />}
                  </React.Fragment>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

       {/* Admin Panel Link */}
       {user && (
          <div className="mt-8">
            <Link href="/admin">
                <Card className="hover:bg-accent transition-colors cursor-pointer border-2 border-transparent hover:border-primary">
                  <CardHeader className="flex flex-row items-center gap-4">
                    <div className="bg-primary/10 p-3 rounded-full">
                      <Building className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle>{translations.admin_panel[language]}</CardTitle>
                      <CardDescription>{translations.admin_panel_description[language]}</CardDescription>
                    </div>
                  </CardHeader>
                </Card>
            </Link>
          </div>
       )}
    </div>
  );
}
