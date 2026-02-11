import React, { useRef, useEffect, useState, useCallback } from "react";
import Webcam from "react-webcam";
import { FaceMesh } from "@mediapipe/face_mesh";
import { Camera } from "@mediapipe/camera_utils";
import { Button } from "@/components/ui/button";
import { Camera as CameraIcon, RotateCcw, Loader2 } from "lucide-react";
import { useCreateCapture } from "@/hooks/use-captures";
import { useToast } from "@/hooks/use-toast";

// --- Mustache SVG Asset ---
const MUSTACHE_SVG = `
<svg width="200" height="100" viewBox="0 0 200 100" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M100 20C100 20 80 50 50 50C20 50 0 30 0 30C0 30 10 70 50 70C90 70 100 40 100 40C100 40 110 70 150 70C190 70 200 30 200 30C200 30 180 50 150 50C120 50 100 20 100 20Z" fill="#1a1a1a"/>
</svg>
`;

const MUSTACHE_IMG = new Image();
MUSTACHE_IMG.src = "data:image/svg+xml;base64," + btoa(MUSTACHE_SVG);

// --- Constants ---
const UPPER_LIP_LANDMARK = 164; // Center of upper lip
const MOUTH_LEFT_CORNER = 61;
const MOUTH_RIGHT_CORNER = 291;

export function MustacheCamera() {
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [processing, setProcessing] = useState(false);
  const { mutate: saveCapture, isPending: isSaving } = useCreateCapture();
  const { toast } = useToast();

  // Initialize MediaPipe FaceMesh
  useEffect(() => {
    const faceMesh = new FaceMesh({
      locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
      },
    });

    faceMesh.setOptions({
      maxNumFaces: 1,
      refineLandmarks: true,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    faceMesh.onResults(onResults);

    if (
      typeof webcamRef.current !== "undefined" &&
      webcamRef.current !== null &&
      webcamRef.current.video !== null
    ) {
      const camera = new Camera(webcamRef.current.video, {
        onFrame: async () => {
          if (webcamRef.current?.video) {
            await faceMesh.send({ image: webcamRef.current.video });
          }
        },
        width: 720,
        height: 1280,
      });
      camera.start();
      setIsCameraReady(true);
    }

    return () => {
      // Cleanup happens automatically via GC usually, but good to be aware
      // faceMesh.close(); // Method exists on some versions
    };
  }, []);

  const onResults = (results: any) => {
    if (!canvasRef.current || !webcamRef.current?.video) return;

    const videoWidth = webcamRef.current.video.videoWidth;
    const videoHeight = webcamRef.current.video.videoHeight;

    canvasRef.current.width = videoWidth;
    canvasRef.current.height = videoHeight;

    const ctx = canvasRef.current.getContext("2d");
    if (!ctx) return;

    ctx.save();
    ctx.clearRect(0, 0, videoWidth, videoHeight);
    
    // Draw the video frame to the canvas first (so we can capture the whole thing later)
    ctx.drawImage(results.image, 0, 0, videoWidth, videoHeight);

    if (results.multiFaceLandmarks) {
      for (const landmarks of results.multiFaceLandmarks) {
        // Calculate mustache position and size
        const upperLip = landmarks[UPPER_LIP_LANDMARK];
        const leftMouth = landmarks[MOUTH_LEFT_CORNER];
        const rightMouth = landmarks[MOUTH_RIGHT_CORNER];

        // Width based on mouth width
        const mouthWidth = Math.sqrt(
          Math.pow((rightMouth.x - leftMouth.x) * videoWidth, 2) +
          Math.pow((rightMouth.y - leftMouth.y) * videoHeight, 2)
        );

        // Mustache is usually a bit wider than the mouth corners
        const mustacheWidth = mouthWidth * 1.8; 
        const mustacheHeight = mustacheWidth * 0.5; // Aspect ratio of our SVG

        // Center calculation
        const x = upperLip.x * videoWidth - mustacheWidth / 2;
        // Shift down slightly to sit BETWEEN the lip and nose (previously 0.7 which was too high)
        const y = upperLip.y * videoHeight - mustacheHeight * 0.45; 

        // Rotation based on head tilt (angle between mouth corners)
        const dx = (rightMouth.x - leftMouth.x) * videoWidth;
        const dy = (rightMouth.y - leftMouth.y) * videoHeight;
        const angle = Math.atan2(dy, dx);

        ctx.translate(x + mustacheWidth / 2, y + mustacheHeight / 2);
        ctx.rotate(angle);
        ctx.drawImage(MUSTACHE_IMG, -mustacheWidth / 2, -mustacheHeight / 2, mustacheWidth, mustacheHeight);
        ctx.restore();
      }
    }
  };

  const capturePhoto = useCallback(() => {
    if (!canvasRef.current) return;
    setProcessing(true);

    try {
      const dataUrl = canvasRef.current.toDataURL("image/jpeg", 0.9);
      saveCapture(
        { imageUrl: dataUrl },
        {
          onSuccess: () => {
            toast({
              title: "Dapper!",
              description: "Your mustache moment has been captured.",
            });
            setProcessing(false);
          },
          onError: () => {
            toast({
              variant: "destructive",
              title: "Error",
              description: "Could not save your photo.",
            });
            setProcessing(false);
          },
        }
      );
    } catch (error) {
      console.error(error);
      setProcessing(false);
    }
  }, [saveCapture, toast]);

  return (
    <div className="relative w-full max-w-md mx-auto overflow-hidden rounded-3xl shadow-2xl border-4 border-primary/20 bg-black aspect-[9/16]">
      {/* Hidden webcam element - we render to canvas instead */}
      <Webcam
        ref={webcamRef}
        audio={false}
        width={720}
        height={1280}
        screenshotFormat="image/jpeg"
        className="hidden"
        videoConstraints={{ 
          facingMode: "user",
          aspectRatio: 9/16
        }}
      />

      {/* The Canvas where magic happens */}
      <canvas
        ref={canvasRef}
        className="w-full h-full object-cover mirror-mode" 
        style={{ transform: "scaleX(-1)" }} // Mirror effect for natural feel
      />

      {/* Loading Overlay */}
      {!isCameraReady && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-900 text-white z-20">
          <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
          <p className="text-xl font-display tracking-wider">Preparing Grooming Station...</p>
        </div>
      )}

      {/* Controls */}
      <div className="absolute bottom-0 inset-x-0 p-6 bg-gradient-to-t from-black/80 to-transparent flex justify-center items-center gap-4 z-10">
        <Button
          onClick={capturePhoto}
          disabled={!isCameraReady || isSaving || processing}
          className="h-16 w-16 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/40 border-4 border-white/20 transition-all hover:scale-110 active:scale-95 flex items-center justify-center"
        >
          {isSaving || processing ? (
            <Loader2 className="w-8 h-8 animate-spin" />
          ) : (
            <CameraIcon className="w-8 h-8" />
          )}
        </Button>
      </div>
    </div>
  );
}
