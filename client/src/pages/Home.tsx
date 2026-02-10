import React from "react";
import { Link } from "wouter";
import { MustacheCamera } from "@/components/MustacheCamera";
import { Button } from "@/components/ui/button";
import { GalleryVerticalEnd, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="px-6 py-6 border-b border-border/40 bg-white/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 p-2 rounded-xl">
              <Sparkles className="w-6 h-6 text-primary animate-pulse" />
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">
              The Gentleman's Filter
            </h1>
          </div>
          
          <Link href="/gallery">
            <Button variant="outline" className="gap-2 font-medium border-primary/20 hover:bg-primary/5 hover:text-primary transition-colors">
              <GalleryVerticalEnd className="w-4 h-4" />
              View Gallery
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container max-w-7xl mx-auto px-4 py-8 md:py-12 flex flex-col items-center gap-8">
        <div className="text-center max-w-2xl space-y-4">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl lg:text-6xl font-display text-foreground leading-tight"
          >
            Sophistication in <span className="text-primary italic">Seconds</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg md:text-xl text-muted-foreground font-serif italic"
          >
            "A man without a mustache is like a cup of tea without sugar." — English Proverb
          </motion.p>
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="w-full"
        >
          <MustacheCamera />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl mt-8">
          <FeatureCard 
            title="Real-time Grooming" 
            desc="Advanced facial detection places the stache perfectly every time."
          />
          <FeatureCard 
            title="Instant Class" 
            desc="Transform from rugged to refined with a single click."
          />
          <FeatureCard 
            title="Share the Style" 
            desc="Save your dashing look to the gallery and share with the world."
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/40 py-8 text-center text-muted-foreground">
        <p className="font-serif italic text-sm">
          Built for the discerning individual.
        </p>
      </footer>
    </div>
  );
}

function FeatureCard({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-border/50 hover:shadow-md transition-shadow">
      <h3 className="font-display text-xl mb-2 text-primary">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{desc}</p>
    </div>
  );
}
