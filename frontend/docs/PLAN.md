# Project Plan: WebP Image Upload Pipeline

## Context
The user wants to add a WebP conversion feature to an image upload pipeline. 

## Implementation (Client-side approach)

### Completed
- [x] `frontend/src/hooks/useImageToWebP.ts` — Canvas-based image-to-WebP conversion
- [x] `frontend/src/components/ImageUploader.tsx` — Drag-and-drop + click file picker with preview
- [x] `frontend/src/store/chatSlice.ts` — Added `pendingImage` state + `buildApiMessage()` for Claude API image format
- [x] `frontend/src/components/ChatInput.tsx` — Integrated ImageUploader
- [x] `frontend/src/components/ChatMessage.tsx` — Displays attached images
- [x] `frontend/src/components/ChatList.tsx` — Passes image prop to ChatMessage

### How it works
1. User drags/drops or selects an image (PNG, JPEG, GIF, BMP, TIFF)
2. `convertToWebP()` uses Canvas API to convert to WebP at 80% quality
3. Image is stored in Redux `pendingImage` state
4. On send, `buildApiMessage()` formats it as Claude API base64 image content
5. Size reduction is shown (original → WebP, with percentage)

### No new backend dependencies needed
Claude's API accepts base64-encoded images directly in the message content array.
