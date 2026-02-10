## Packages
react-webcam | For accessing the device camera
@mediapipe/face_mesh | For robust facial landmark detection (high precision for lip placement)
@mediapipe/camera_utils | Helper utils for camera frame processing
@mediapipe/drawing_utils | For debugging or drawing landmarks if needed
framer-motion | For smooth animations and page transitions

## Notes
- Needs access to user webcam.
- Must handle camera permissions gracefully.
- Face Mesh model files will be loaded from CDN by the Mediapipe library, requires internet access on client.
- Tailwind config needs to support the custom fonts defined in index.css.
