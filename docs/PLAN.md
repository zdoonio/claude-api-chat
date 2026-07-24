# Project Plan: WebP Image Upload Pipeline

## Context
The user wants to add a WebP conversion feature to an image upload pipeline. Currently, no upload pipeline exists. The goal is to allow users to upload images and have them converted to WebP format to optimize storage and delivery.

## Implementation Strategy

### Phase 1: Exploration & Requirement Gathering
- Clarify if conversion should happen client-side (browser) or server-side (FastAPI).
- [ ] Identify the best approach based on user preference (bandwidth vs. server load).

### Phase 2: Backend Development (Server-side approach)
- [ ] Add `Pillow` to `backend/requirements.txt`.
- [ ] Create a `media/` directory for storage.
- [ ] Implement `/api/upload` endpoint in `backend/main.py`.
- [ ] Implement image conversion logic (to WebP).

### Phase 3: Frontend Development
- [ ] Create a `FileUploader` component in React.
- [ ] Implement `FormData` handling for file uploads.
- [ ] Display the uploaded image (or its converted version).

### Phase 4: Integration & Testing
- [ ] End-to-end testing: Upload image -> Check server `media/` directory for `.webp` file.
- [ ] Error handling for unsupported file types.
