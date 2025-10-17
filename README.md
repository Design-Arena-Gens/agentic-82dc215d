# Air.inc Clone - Brand Asset Management Platform

A cloud storage platform for brands to manage their static and video ads, inspired by Air.inc.

## Features

- **File Upload & Management**: Upload, download, and delete files with drag-and-drop support
- **Folder Organization**: Create and manage folders to organize your brand assets
- **Search Functionality**: Quick search across all your files
- **Beautiful UI**: Modern gradient design with Tailwind CSS and shadcn/ui components
- **File Type Icons**: Visual indicators for different file types (images, videos, documents)
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Tech Stack

### Backend
- **FastAPI**: Modern Python web framework for building APIs
- **Poetry**: Python dependency management
- **In-memory storage**: Simple proof-of-concept storage (data resets on server restart)

### Frontend
- **React**: UI library with TypeScript
- **Vite**: Fast build tool and dev server
- **Tailwind CSS**: Utility-first CSS framework
- **shadcn/ui**: Beautiful, accessible component library
- **Lucide React**: Icon library

## Architecture

### Backend Endpoints

- `GET /healthz` - Health check endpoint
- `GET /api/files?folder_id=<id>` - Get files and folders in a specific folder
- `POST /api/upload` - Upload a file
- `GET /api/files/{file_id}` - Download a specific file
- `DELETE /api/files/{file_id}` - Delete a file
- `POST /api/folders` - Create a new folder
- `DELETE /api/folders/{folder_id}` - Delete a folder and its contents
- `GET /api/search?query=<term>` - Search for files by name

### Frontend Components

- **File Upload**: Multi-file upload with progress tracking
- **Folder Navigation**: Click folders to navigate, back button to return
- **File Cards**: Grid layout with hover actions (download, delete)
- **Search Bar**: Real-time search with instant results
- **Toast Notifications**: User feedback for all actions

## Live Demo

- **Frontend**: https://agentic-82dc215d.vercel.app
- **Backend API**: https://app-iuuaeiti.fly.dev

## Local Development

### Backend

```bash
cd backend
poetry install
poetry run fastapi dev app/main.py
```

The backend will be available at http://localhost:8000

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at http://localhost:5173

## Deployment

### Backend (Fly.io)

The backend is deployed to Fly.io and can be redeployed using the deploy tool.

### Frontend (Vercel)

The frontend is deployed to Vercel. To redeploy:

```bash
cd frontend
npm run build
vercel deploy --prod --yes --token $VERCEL_TOKEN
```

## Environment Variables

### Frontend (.env)

```
VITE_API_URL=https://app-iuuaeiti.fly.dev
```

For local development, use:
```
VITE_API_URL=http://localhost:8000
```

## Notes

- **In-Memory Storage**: The current implementation uses in-memory storage for simplicity. Data will be lost when the backend restarts. For production use, consider integrating a persistent database or cloud storage service (S3, Google Cloud Storage, etc.).
- **File Size Limits**: No explicit file size limits are enforced. For production, consider adding validation and limits.
- **Authentication**: No authentication is implemented in this proof of concept. Add authentication before deploying to production.

## Future Enhancements

- Persistent storage with database integration
- User authentication and authorization
- File sharing and collaboration features
- File preview for images and videos
- Drag-and-drop file upload
- Bulk file operations
- File versioning
- Team workspaces
- Activity logs and audit trails

## Author

Built by Devin for Design Arena Founders (@grxxce)

Link to Devin run: https://app.devin.ai/sessions/fa0d7442c91742d699f8620fc62c339c
