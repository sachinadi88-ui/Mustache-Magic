import React from "react";
import { Link } from "wouter";
import { useCaptures } from "@/hooks/use-captures";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2, Download } from "lucide-react";
import { motion } from "framer-motion";

export default function Gallery() {
  const { data: captures, isLoading, error } = useCaptures();

  const handleDownload = (imageUrl: string, id: number) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `gentleman-capture-${id}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
          <p className="font-display text-xl text-muted-foreground animate-pulse">
            Curating the collection...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="text-center space-y-4 max-w-md">
          <div className="text-4xl">🧐</div>
          <h2 className="text-2xl font-display font-bold">Oh, bother!</h2>
          <p className="text-muted-foreground">
            We seem to have misplaced the gallery. Perhaps try refreshing?
          </p>
          <Link href="/">
            <Button className="mt-4">Return to Studio</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="px-6 py-6 border-b border-border/40 bg-white/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link href="/">
            <Button variant="ghost" className="gap-2 group hover:text-primary hover:bg-primary/5">
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              Back to Studio
            </Button>
          </Link>
          
          <h1 className="text-2xl font-display font-bold text-foreground">
            Hall of Fame
          </h1>
          
          <div className="w-24"></div> {/* Spacer for centering */}
        </div>
      </header>

      <main className="container max-w-7xl mx-auto px-4 py-8 md:py-12">
        {!captures || captures.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center space-y-6">
            <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center text-4xl grayscale opacity-50">
              🧔
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-display font-bold text-foreground">
                The Gallery is Empty
              </h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                No distinguished portraits found yet. Be the first to grace these walls with your magnificent mustache.
              </p>
            </div>
            <Link href="/">
              <Button size="lg" className="btn-primary mt-4">
                Capture Your First Portrait
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {captures.map((capture, index) => (
              <motion.div
                key={capture.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="group relative aspect-[4/3] bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 border border-border"
              >
                <img
                  src={capture.imageUrl}
                  alt={`Capture ${capture.id}`}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                
                {/* Overlay actions */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3 backdrop-blur-[2px]">
                   <Button 
                    onClick={() => handleDownload(capture.imageUrl, capture.id)}
                    variant="secondary"
                    className="gap-2 bg-white/90 hover:bg-white text-foreground"
                   >
                     <Download className="w-4 h-4" />
                     Save
                   </Button>
                </div>
                
                {/* Timestamp badge */}
                <div className="absolute bottom-3 right-3 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-xs text-white/90 font-mono">
                  {new Date(capture.createdAt).toLocaleDateString()}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
