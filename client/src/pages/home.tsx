import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { FeatureCard } from "@/components/ui/feature-card";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useStore } from "@/lib/store";
import { translations } from "@/lib/translations";
import { AuthModal } from "@/components/auth-modal";
import { useState } from "react";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  Hammer, 
  Shield, 
  Skull, 
  Users, 
  Cpu, 
  Map as MapIcon, 
  Box, 
  Flame,
  ArrowRight,
  Globe
} from "lucide-react";

// Assets
import heroImage from "@assets/generated_images/atmospheric_survival_game_landscape_with_settlement.png";
import buildImage from "@assets/generated_images/first_person_view_of_building_a_wooden_wall.png";
import inventoryImage from "@assets/generated_images/game_inventory_ui_with_rpg_stats.png";
import cityImage from "@assets/generated_images/large_fortified_city_with_army.png";

export default function Home() {
  const { language, setLanguage, user } = useStore();
  const t = translations[language];
  const [authOpen, setAuthOpen] = useState(false);
  const [, setLocation] = useLocation();

  const handlePlayClick = () => {
    if (user) {
      setLocation("/play");
    } else {
      setAuthOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <AuthModal open={authOpen} onOpenChange={setAuthOpen} />
      
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/10 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="font-display text-2xl font-bold tracking-widest text-primary">
            SETTLEMENT AGE
          </div>
          <div className="hidden md:flex gap-8 text-sm font-medium tracking-wide text-muted-foreground items-center">
            <a href="#features" className="hover:text-primary transition-colors">{t.nav.features}</a>
            <a href="#world" className="hover:text-primary transition-colors">{t.nav.world}</a>
            <a href="#roadmap" className="hover:text-primary transition-colors">{t.nav.roadmap}</a>
            
            <div className="h-4 w-px bg-white/20 mx-2" />
            
            <button 
              onClick={() => setLanguage(language === 'ru' ? 'en' : 'ru')}
              className="flex items-center gap-2 hover:text-white transition-colors uppercase"
            >
              <Globe className="w-4 h-4" />
              {language}
            </button>
          </div>
          
          <div className="flex items-center gap-4">
            {user ? (
               <div className="flex items-center gap-3">
                 <span className="text-sm text-primary font-bold">{user.nickname}</span>
                 <Button onClick={() => setLocation("/play")} className="bg-primary hover:bg-primary/90 text-white">
                   {t.nav.play}
                 </Button>
               </div>
            ) : (
              <Button 
                variant="outline" 
                className="border-primary/50 text-primary hover:bg-primary hover:text-white transition-all"
                onClick={() => setAuthOpen(true)}
              >
                {t.nav.login}
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-background z-10" />
          <img 
            src={heroImage} 
            alt="Hero Background" 
            className="w-full h-full object-cover scale-105 animate-slow-zoom"
          />
        </div>

        <div className="relative z-20 text-center max-w-4xl px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
          >
            <h1 className="text-5xl md:text-8xl font-display font-black tracking-tighter text-white mb-6 drop-shadow-2xl uppercase">
              {t.hero.title_prefix} <span className="text-primary">{t.hero.title_suffix}</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-300 mb-10 max-w-2xl mx-auto leading-relaxed">
              {t.hero.subtitle}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                className="bg-primary hover:bg-primary/90 text-white px-8 py-6 text-lg rounded-none border border-white/10"
                onClick={handlePlayClick}
              >
                {t.hero.play_alpha}
              </Button>
              <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10 px-8 py-6 text-lg rounded-none backdrop-blur-sm">
                {t.hero.view_trailer}
              </Button>
            </div>
          </motion.div>
        </div>
        
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce text-white/50">
          <ArrowRight className="rotate-90 w-8 h-8" />
        </div>
      </header>

      {/* Core Pillars */}
      <section id="features" className="py-24 px-6 relative">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-display font-bold mb-4">{t.features.heading}</h2>
            <div className="w-24 h-1 bg-primary mx-auto" />
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
              title={t.features.survival.title}
              description={t.features.survival.desc}
              image={inventoryImage}
              delay={0.1}
            />
            <FeatureCard 
              title={t.features.building.title}
              description={t.features.building.desc}
              image={buildImage}
              delay={0.2}
            />
            <FeatureCard 
              title={t.features.cities.title}
              description={t.features.cities.desc}
              image={cityImage}
              delay={0.3}
            />
          </div>
        </div>
      </section>

      {/* Detailed Stats / RPG System */}
      <section className="py-24 bg-secondary/20 border-y border-white/5">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="text-4xl font-display font-bold mb-6">{t.rpg.heading}</h2>
              <p className="text-lg text-muted-foreground mb-8">
                {t.rpg.subheading}
              </p>
              
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded border border-primary/20">
                      <Users className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-bold">{t.rpg.stats.str}</h4>
                      <p className="text-sm text-muted-foreground">{t.rpg.stats.str_desc}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded border border-primary/20">
                      <Flame className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-bold">{t.rpg.stats.end}</h4>
                      <p className="text-sm text-muted-foreground">{t.rpg.stats.end_desc}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded border border-primary/20">
                      <Cpu className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-bold">{t.rpg.stats.int}</h4>
                      <p className="text-sm text-muted-foreground">{t.rpg.stats.int_desc}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded border border-primary/20">
                      <Box className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-bold">{t.rpg.stats.sur}</h4>
                      <p className="text-sm text-muted-foreground">{t.rpg.stats.sur_desc}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded border border-primary/20">
                      <Hammer className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-bold">{t.rpg.stats.crf}</h4>
                      <p className="text-sm text-muted-foreground">{t.rpg.stats.crf_desc}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded border border-primary/20">
                      <Shield className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-bold">{t.rpg.stats.cmb}</h4>
                      <p className="text-sm text-muted-foreground">{t.rpg.stats.cmb_desc}</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative"
            >
              <div className="absolute -inset-4 bg-primary/20 blur-3xl rounded-full opacity-20" />
              <div className="relative border border-white/10 bg-black/50 p-6 backdrop-blur-md rounded-lg shadow-2xl">
                 {/* Mock RPG UI */}
                 <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
                    <h3 className="font-display text-xl text-primary">{t.rpg.ui.title}</h3>
                    <span className="text-xs text-muted-foreground">{t.rpg.ui.level}</span>
                 </div>
                 
                 <div className="space-y-4 mb-6">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>{t.rpg.ui.health}</span>
                        <span className="text-red-400">85%</span>
                      </div>
                      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-red-600 w-[85%]" />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>{t.rpg.ui.stamina}</span>
                        <span className="text-yellow-400">60%</span>
                      </div>
                      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-yellow-500 w-[60%]" />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>{t.rpg.ui.thirst}</span>
                        <span className="text-blue-400">92%</span>
                      </div>
                      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 w-[92%]" />
                      </div>
                    </div>
                 </div>

                 <div className="grid grid-cols-4 gap-2">
                    {[1,2,3,4,5,6,7,8].map((i) => (
                      <div key={i} className="aspect-square bg-white/5 border border-white/10 rounded flex items-center justify-center hover:border-primary/50 transition-colors cursor-pointer">
                        {i === 1 && <Hammer className="w-5 h-5 text-stone-400" />}
                        {i === 2 && <MapIcon className="w-5 h-5 text-stone-400" />}
                      </div>
                    ))}
                 </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* World / Map Section */}
      <section id="world" className="py-24 px-6">
        <div className="container mx-auto text-center max-w-4xl">
           <h2 className="text-4xl font-display font-bold mb-8">{t.world.heading}</h2>
           <p className="text-lg text-muted-foreground mb-12">
             {t.world.desc}
           </p>
           
           <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {['forest', 'desert', 'mountains', 'tundra'].map((biome) => (
                <div key={biome} className="p-6 border border-white/10 bg-card/30 hover:bg-card/50 transition-colors">
                  <div className="h-20 flex items-center justify-center mb-4">
                    <MapIcon className="w-10 h-10 text-primary opacity-80" />
                  </div>
                  <h3 className="font-display font-bold">{t.world.biomes[biome as keyof typeof t.world.biomes]}</h3>
                </div>
              ))}
           </div>
        </div>
      </section>

      {/* Roadmap */}
      <section id="roadmap" className="py-24 bg-black/40 border-t border-white/5">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-display font-bold mb-16 text-center">{t.roadmap.heading}</h2>
          
          <div className="max-w-3xl mx-auto space-y-12 relative before:absolute before:left-[19px] before:top-0 before:bottom-0 before:w-0.5 before:bg-white/10">
            {[t.roadmap.p1, t.roadmap.p2, t.roadmap.p3, t.roadmap.p4].map((phase, i) => (
              <div key={i} className="flex gap-8 items-start relative">
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center shrink-0 z-10 border-4 border-background",
                  i === 1 ? "bg-primary text-white" : "bg-muted text-muted-foreground"
                )}>
                  {i + 1}
                </div>
                <div className={cn(
                  "flex-1 p-6 rounded border",
                  i === 1 ? "bg-card border-primary/30" : "bg-card/30 border-white/5"
                )}>
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold font-display">{phase.title}</h3>
                    <span className={cn(
                      "text-xs px-2 py-1 rounded font-mono",
                      i === 1 ? "bg-primary/20 text-primary" : "bg-white/5 text-muted-foreground"
                    )}>{phase.status}</span>
                  </div>
                  <p className="text-muted-foreground">{phase.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/10 bg-black text-center">
        <div className="container mx-auto px-6">
          <div className="font-display text-2xl font-bold text-primary mb-6">SETTLEMENT AGE</div>
          <div className="flex justify-center gap-8 text-sm text-muted-foreground mb-8">
            <a href="#features" className="hover:text-white transition-colors">{t.nav.features}</a>
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors">Press Kit</a>
            <a href="#" className="hover:text-white transition-colors">Discord</a>
          </div>
          <p className="text-xs text-white/20">
            © 2024 Settlement Age. All rights reserved. Concept Art & Prototype.
          </p>
        </div>
      </footer>
    </div>
  );
}
